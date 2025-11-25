const { authJwt } = require("../middleware");

module.exports = app => {
  const comments = require("../controllers/comment.controller.js");
  var router = require("express").Router();

  router.post("/", [authJwt.verifyToken], comments.create);
  router.get("/task/:taskId", [authJwt.verifyToken], comments.findAllByTask);

  app.use('/comments', router);
};
