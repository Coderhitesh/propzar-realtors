// Express 5 forwards rejected promises automatically; kept for explicitness and Express 4 compatibility.
module.exports = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
