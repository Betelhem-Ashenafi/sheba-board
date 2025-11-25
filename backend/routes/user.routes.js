const { authJwt } = require("../middleware");
const users = require("../controllers/user.controller.js");

module.exports = function(app) {
  app.use(function(req, res, next) {
    res.header(
      "Access-Control-Allow-Headers",
      "x-access-token, Origin, Content-Type, Accept"
    );
    next();
  });

  app.get(
    "/users",
    [authJwt.verifyToken],
    users.findAll
  );

  app.get(
    "/users/profile",
    [authJwt.verifyToken],
    users.profile
  );

  app.put(
    "/users/profile",
    [authJwt.verifyToken],
    users.updateProfile
  );
};
