module.exports = app => {
  const rules = require("../controllers/rule.controller.js");
  var router = require("express").Router();

  router.post("/", rules.create);
  router.get("/project/:projectId", rules.findAllByProject);
  router.delete("/:id", rules.delete);

  app.use('/api/rules', router);
};
