const test = require('node:test');
const assert = require('node:assert');
const { points, overs, runRate } = require('../score');

test('right bucket 10, adjacent 3, far 0', () => {
  assert.strictEqual(points('6-10', 8), 10);
  assert.strictEqual(points('6-10', 11), 3);
  assert.strictEqual(points('0-5', 11), 0);
});
test('overs count legal balls', () => assert.strictEqual(overs(64), '10.4'));
test('run rate', () => {
  assert.strictEqual(runRate(0, 0), '0.00');
  assert.strictEqual(runRate(30, 24), '7.50');
});
