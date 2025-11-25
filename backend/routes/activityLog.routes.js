const { authJwt } = require("../middleware");

module.exports = app => {
  const activityLogs = require("../controllers/activityLog.controller.js");
  var router = require("express").Router();

  router.get("/recent", [authJwt.verifyToken], activityLogs.getRecent);
  router.get("/task/:taskId", [authJwt.verifyToken], activityLogs.findAllByTask);
  router.get("/project/:projectId", [authJwt.verifyToken], activityLogs.findAllByProject);

  app.use('/activity-logs', router);
};
