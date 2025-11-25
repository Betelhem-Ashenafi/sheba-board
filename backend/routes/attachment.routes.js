const { authJwt } = require("../middleware");
const upload = require("../middleware/upload");

module.exports = app => {
  const attachments = require("../controllers/attachment.controller.js");
  var router = require("express").Router();

  router.post("/upload", [authJwt.verifyToken, upload.single("file")], attachments.upload);
  router.get("/", [authJwt.verifyToken], attachments.findAll);
  router.get("/task/:taskId", [authJwt.verifyToken], attachments.findAllByTask);
  router.delete("/:id", [authJwt.verifyToken], attachments.delete);

  app.use('/attachments', router);
};
