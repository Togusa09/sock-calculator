import { isSameData } from "./isSameData";

test.each([
  [{ a: 1, b: { c: [1, 2] } }, { b: { c: [1, 2] }, a: 1 }, true],
  [{ a: 1, b: undefined }, { a: 1 }, true],
  [{ a: 1 }, { a: 2 }, false],
  [{ a: [1] }, { a: [1, 2] }, false],
  [[], {}, false],
  [null, {}, false],
])("compares %j with %j", (a, b, expected) => {
  expect(isSameData(a, b)).toBe(expected);
});
