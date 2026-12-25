import assert from "node:assert/strict";
import { loadPrint } from "../lib/print-reader";
import { encodeMesh } from "../lib/print-mesh";
import { depositFor, priceMesh, floorPrice } from "../lib/print-lab/quote";
import { estimate } from "../lib/print-lab/costs";
async function check() {
  const vertices = [
    [0, 0, 0],
    [30, 0, 0],
    [0, 30, 0],
    [0, 0, 30],
  ];
  const triangles = [0, 2, 1, 0, 1, 3, 0, 3, 2, 1, 2, 3].flatMap(
    (i) => vertices[i],
  );
  const read = (v: number[]) =>
    loadPrint(new File([encodeMesh(new Float32Array(v))], "test.stl"));
  const model = await read(triangles);
  assert.equal(model.cm3, 4.5);
  assert.deepEqual(model.dimensions, [30, 30, 30]);
  assert.equal((await read(triangles.slice(9))).cm3, 0);
  assert.equal((await read([...triangles, ...triangles])).cm3, 0);
  const plain = priceMesh(model.cm3, model.dimensions, "PLA", 1, 1)!;
  const batch = priceMesh(model.cm3, model.dimensions, "PETG", 5, 2)!;
  assert.ok(
    batch.grams > plain.grams * 5 &&
      batch.minutes > plain.minutes &&
      batch.total > plain.total,
  );
  assert.ok(batch.total >= estimate(batch.costs).total / 0.6);
  assert.ok(floorPrice({ ...batch.costs, margin: 5 }) === batch.total);
  assert.equal(priceMesh(0, model.dimensions, "PLA", 1, 1), null);
  assert.equal(priceMesh(10, [100, 100, 300], "PLA", 1, 1), null);
  assert.equal(depositFor(2499), 1250);
  console.log(
    "Passed STL dimensions, volume, open and duplicated surfaces, quantity, time, material, color, margin and deposit rounding.",
  );
}
void check();
