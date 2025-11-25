const { authJwt } = require("../middleware");

module.exports = app => {
  const workspaces = require("../controllers/workspace.controller.js");
  var router = require("express").Router();

  router.post("/", [authJwt.verifyToken], workspaces.create);
  router.get("/", [authJwt.verifyToken], workspaces.findAll);
  router.get("/:id", [authJwt.verifyToken], workspaces.findOne);
  router.put("/:id", [authJwt.verifyToken], workspaces.update);
  router.delete("/:id", [authJwt.verifyToken], workspaces.delete);

  app.use('/workspaces', router);
};
