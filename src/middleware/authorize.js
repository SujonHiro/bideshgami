module.exports = function authorize(...requiredPermissions) {
  return (req, res, next) => {
    try {
      const user = req.user;

      if (!user) {
        return res.status(401).json({
          success: false,
          message: "Unauthorized: Not authenticated.",
        });
      }

      const userPermissions = user.permissions || [];

      if (userPermissions.includes("*")) {
        return next();
      }

      const hasAny = requiredPermissions.some((p) =>
        userPermissions.includes(p),
      );

      if (!hasAny) {
        return res.status(403).json({
          success: false,
          message: "Forbidden: Insufficient permissions.",
        });
      }

      next();
    } catch (error) {
      console.error("Authorization error:", error);
      res.status(500).json({
        success: false,
        message: "Authorization check failed.",
      });
    }
  };
};
