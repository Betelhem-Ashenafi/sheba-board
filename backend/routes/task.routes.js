const { authJwt } = require("../middleware");

module.exports = app => {
  const tasks = require("../controllers/task.controller.js");
  var router = require("express").Router();

  router.post("/", [authJwt.verifyToken], tasks.create);
  router.post("/ai-assist", [authJwt.verifyToken], tasks.aiAssist);
  router.get("/", [authJwt.verifyToken], tasks.findAll);
  router.put("/:id/position", [authJwt.verifyToken], tasks.updatePosition);
  router.put("/:id", [authJwt.verifyToken], tasks.update);
  router.post("/:id/assign", [authJwt.verifyToken], tasks.assignUser);
  router.post("/:id/unassign", [authJwt.verifyToken], tasks.removeUser);
  router.delete("/:id", [authJwt.verifyToken], tasks.delete);

  app.use('/tasks', router);
};
