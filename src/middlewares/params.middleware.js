// Rejects route ids that are not positive integers with a 404, before any query:
// "abc" or "1.5" never name a row, and Number() would turn them into NaN.
const requireIntegerParams =
  (...names) =>
  (req, res, next) => {
    for (const name of names) {
      const value = req.params[name];
      if (value !== undefined && !/^[1-9]\d*$/.test(value)) {
        return res.status(404).json({ message: "Not found" });
      }
    }
    return next();
  };

module.exports = { requireIntegerParams };
