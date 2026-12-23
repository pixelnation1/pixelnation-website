// Canonical transport is a geometry-only binary STL. Never forward the original archive.
export const maxFaces = 45000;
export const maxCoordinate = 100000;
export const maxEncoded = Math.ceil((84 + maxFaces * 50) / 3) * 4;

export function encodeMesh(vertices: Float32Array) {
  const count = vertices.length / 9;
  if (!Number.isInteger(count) || count < 1 || count > maxFaces) throw new Error("Use a mesh with 1–45,000 triangles.");
  const buffer = new ArrayBuffer(84 + count * 50);
  const view = new DataView(buffer);
  view.setUint32(80, count, true);
  for (let i = 0; i < count; i++) {
    const offset = 84 + i * 50;
    for (let j = 0; j < 9; j++) {
      const n = vertices[i * 9 + j];
      if (!Number.isFinite(n) || Math.abs(n) > maxCoordinate) throw new Error("Check the model coordinates.");
      view.setFloat32(offset + 12 + j * 4, n, true);
    }
    const t = i * 9;
    const [ax,ay,az,bx,by,bz,cx,cy,cz] = vertices.subarray(t, t + 9);
    const x = (by-ay)*(cz-az)-(bz-az)*(cy-ay);
    const y = (bz-az)*(cx-ax)-(bx-ax)*(cz-az);
    const z = (bx-ax)*(cy-ay)-(by-ay)*(cx-ax);
    const length = Math.hypot(x,y,z) || 1;
    view.setFloat32(offset, x/length, true);
    view.setFloat32(offset+4, y/length, true);
    view.setFloat32(offset+8, z/length, true);
  }
  return buffer;
}

export function readBinary(view: DataView) {
  if (view.byteLength < 134) throw new Error("Incomplete STL file.");
  const count = view.getUint32(80, true);
  if (count < 1 || count > maxFaces || view.byteLength !== 84 + 50 * count) throw new Error("Check the STL file and triangle count.");
  const vertices = new Float32Array(count * 9);
  for (let i=0; i<count; i++) {
    for (let j=0; j<9; j++) vertices[i*9+j] = view.getFloat32(96 + i*50 + j*4, true);
  }
  return vertices;
}
