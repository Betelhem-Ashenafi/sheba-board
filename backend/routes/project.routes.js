const { authJwt } = require("../middleware");

module.exports = app => {
  const projects = require("../controllers/project.controller.js");
  var router = require("express").Router();

  router.post("/", [authJwt.verifyToken], projects.create);
  router.get("/", [authJwt.verifyToken], projects.findAll);
  router.get("/:id", [authJwt.verifyToken], projects.findOne);
  router.put("/:id", [authJwt.verifyToken], projects.update);
  router.post("/:id/invite", [authJwt.verifyToken], projects.inviteMember);
  router.post("/:id/join", projects.joinProject);

  app.use('/projects', router);
};
