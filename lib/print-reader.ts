import { encodeMesh, maxFaces, readBinary } from "./print-mesh";

function number(node: Element, name: string) {
  const value = node.getAttribute(name);
  if (!value?.trim() || !Number.isFinite(Number(value))) throw new Error("Invalid 3MF geometry.");
  return Number(value);
}

async function read3mf(buffer: ArrayBuffer) {
  const { unzipSync, strFromU8 } = await import("fflate");
  let entries = 0, models = 0;
  const files = unzipSync(new Uint8Array(buffer), { filter(entry) {
    if (++entries > 256) throw new Error("Too many items in the 3MF archive.");
    if (!/^3D\/[^/]+\.model$/i.test(entry.name)) return false;
    if (++models !== 1 || entry.originalSize > 8000000) throw new Error("Use one 3MF mesh or share a link instead.");
    return true;
  }});
  const xml = Object.values(files)[0];
  if (!xml || xml.length > 8000000) throw new Error("Missing or oversized 3MF model.");
  const source = strFromU8(xml);
  if (/<!DOCTYPE|<!ENTITY/i.test(source)) throw new Error("Unsupported 3MF document.");
  const doc = new DOMParser().parseFromString(source, "application/xml");
  const nodes = (name: string) => doc.getElementsByTagNameNS("*", name);
  if (doc.documentElement.localName !== "model" || nodes("parsererror").length || nodes("mesh").length !== 1 ||
      nodes("object").length !== 1 || nodes("item").length !== 1 || nodes("components").length ||
      nodes("item")[0].getAttribute("objectid") !== nodes("object")[0].getAttribute("id"))
    throw new Error("For assemblies or multi-part 3MF files, use the reference link instead.");
  const scale = new Map([["millimeter",1],["inch",25.4],["micron",0.001],["centimeter",10],["meter",1000],["foot",304.8]])
    .get(doc.documentElement.getAttribute("unit") || "millimeter");
  const m = (nodes("item")[0].getAttribute("transform") || "1 0 0 0 1 0 0 0 1 0 0 0").trim().split(/\s+/).map(Number);
  if (!scale || m.length !== 12 || !m.every(Number.isFinite)) throw new Error("Unsupported units or orientation.");
  const triangles = nodes("triangle");
  if (triangles.length > maxFaces || nodes("vertex").length > maxFaces*3) throw new Error("This model exceeds 45,000 triangles.");
  const points = Array.from(nodes("vertex"), v => {
    const x=number(v,"x"), y=number(v,"y"), z=number(v,"z");
    return [0,1,2].map(k => scale*(x*m[k]+y*m[k+3]+z*m[k+6]+m[k+9]));
  });
  const result = new Float32Array(9*triangles.length);
  Array.from(triangles).forEach((tri,i) => {
    for (let j=0;j<3;j++) {
      const point = points[number(tri, "v"+(j+1))];
      if (!point) throw new Error("A triangle references a missing vertex.");
      result.set(point, 9*i+3*j);
    }
  });
  return result;
}

function readStl(buffer: ArrayBuffer) {
  const view = new DataView(buffer);
  if (buffer.byteLength >= 84 && 84+50*view.getUint32(80,true) === buffer.byteLength) return readBinary(view);
  const ascii = new TextDecoder().decode(buffer);
  if (!/^\s*solid\b/i.test(ascii) || !/endsolid/i.test(ascii)) throw new Error("Choose a valid STL file.");
  const values: number[] = [];
  for (const match of ascii.matchAll(/\bvertex\s+(\S+)\s+(\S+)\s+(\S+)/gi)) {
    if (values.length >= 9*maxFaces) throw new Error("This model exceeds 45,000 triangles.");
    values.push(Number(match[1]), Number(match[2]), Number(match[3]));
  }
  return Float32Array.from(values);
}

export async function loadPrint(file: File) {
  if (!/\.(stl|3mf)$/i.test(file.name) || !file.size || file.size > 8000000) throw new Error("Choose an STL or 3MF up to 8 MB.");
  const buffer = await file.arrayBuffer();
  const vertices = /\.3mf$/i.test(file.name) ? await read3mf(buffer) : readStl(buffer);
  const bytes = new Uint8Array(encodeMesh(vertices));
  let binary = "";
  for (let i=0;i<bytes.length;i+=16384) binary += String.fromCharCode(...bytes.subarray(i,i+16384));
  const min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity];
  vertices.forEach((v,i) => { min[i%3]=Math.min(min[i%3],v);max[i%3]=Math.max(max[i%3],v); });
  const dimensions = max.map((v,i)=>v-min[i]);
  if (dimensions.some(n=>n < 0.001 || n > 5000)) throw new Error("Check the model dimensions. STL files use millimeters.");
  const edges=new Map<string,number>();
  let volume=0;
  let irregular=false;
  for (let i=0;i<vertices.length;i+=9) {
    const [a,b,c,d,e,f,g,h,j]=vertices.subarray(i,i+9);
    volume += a*(e*j-f*h)-b*(d*j-f*g)+c*(d*h-e*g);
    const keys=[a+","+b+","+c,d+","+e+","+f,g+","+h+","+j];
    for (let k=0;k<3;k++) {
      const start=keys[k],end=keys[(k+1)%3];
      const id=start<end ? start+":"+end : end+":"+start;
      const previous=edges.get(id);
      const direction=start<end ? 1 : -1;
      if(start===end || (previous!==undefined && previous!==-direction)) irregular=true;
      edges.set(id,(previous||0)+direction);
    }
  }
  const cm3 = !irregular && [...edges.values()].every(n=>n===0) ? Math.abs(volume)/6000 : 0;
  return {vertices, encoded:btoa(binary), dimensions, cm3};
}
