const ApiError = require("../utils/ApiError");

function validate(schema, source = "body") {
  return (req, res, next) => {
    const data = req[source] ?? {};
    const result = schema.safeParse(data);
    if (!result.success) {
      const errors = result.error.errors.map((e) => ({
        path: e.path.join("."),
        message: e.message,
      }));
      return next(new ApiError(400, "Validation failed", errors));
    }
    req[source] = result.data;
    next();
  };
}

module.exports = validate;
