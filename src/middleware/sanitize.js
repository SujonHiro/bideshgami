function sanitizeInPlace(obj) {
  if (!obj || typeof obj !== "object") return obj;
  if (Array.isArray(obj)) {
    obj.forEach((v) => sanitizeInPlace(v));
    return obj;
  }
  for (const key of Object.keys(obj)) {
    if (key.startsWith("$") || key.includes(".")) {
      delete obj[key];
    } else if (typeof obj[key] === "object" && obj[key] !== null) {
      sanitizeInPlace(obj[key]);
    }
  }
  return obj;
}

module.exports = function mongoSanitizeLite() {
  return (req, res, next) => {
    if (req.body && typeof req.body === "object") sanitizeInPlace(req.body);
    if (req.params && typeof req.params === "object") sanitizeInPlace(req.params);
    next();
  };
};
