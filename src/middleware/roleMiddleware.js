const roleMiddleware = (...roles) => {
  return (req, res, next) => {
    console.log("userrole:", req.user.role);
    console.log("allowedrols", roles);

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: "Access denied",
      });
    }
    next();
  };
};

module.exports = roleMiddleware;