const ApiError = require("../utils/ApiError");

function ownsResource(Model, { by = "userId", param = "slug", paramField = "slug" } = {}) {
  return async (req, res, next) => {
    try {
      const filter = { [paramField]: req.params[param] };
      const doc = await Model.findOne(filter);
      if (!doc) {
        throw new ApiError(404, "Resource not found");
      }
      const ownerId = doc[by] ? doc[by].toString() : null;
      if (ownerId !== req.user._id.toString()) {
        throw new ApiError(403, "You are not authorized to modify this resource");
      }
      req.resource = doc;
      next();
    } catch (error) {
      next(error);
    }
  };
}

module.exports = ownsResource;
