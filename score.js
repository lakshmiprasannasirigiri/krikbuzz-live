const BUCKETS = ['0-5', '6-10', '11+'];
function points(pick, runs) {
  const gap = Math.abs(BUCKETS.indexOf(pick) - (runs <= 5 ? 0 : runs <= 10 ? 1 : 2));
  return gap === 0 ? 10 : gap === 1 ? 3 : 0;
}
const overs = legal => `${Math.floor(legal / 6)}.${legal % 6}`;
const runRate = (runs, legal) => legal ? (runs * 6 / legal).toFixed(2) : '0.00';
module.exports = { points, overs, runRate };
