const db = require("../models");
const Rule = db.rule;

exports.create = async (req, res) => {
  try {
    const rule = await Rule.create({
      name: req.body.name,
      description: req.body.description,
      triggerType: req.body.triggerType,
      triggerValue: req.body.triggerValue,
      actionType: req.body.actionType,
      actionValue: req.body.actionValue,
      projectId: req.body.projectId,
      isActive: req.body.isActive
    });
    res.send(rule);
  } catch (err) {
    res.status(500).send({
      message: err.message || "Some error occurred while creating the Rule."
    });
  }
};

exports.findAllByProject = async (req, res) => {
  try {
    const rules = await Rule.findAll({
      where: { projectId: req.params.projectId }
    });
    res.send(rules);
  } catch (err) {
    res.status(500).send({
      message: err.message || "Some error occurred while retrieving rules."
    });
  }
};

exports.delete = async (req, res) => {
  try {
    const id = req.params.id;
    await Rule.destroy({
      where: { id: id }
    });
    res.send({ message: "Rule was deleted successfully!" });
  } catch (err) {
    res.status(500).send({
      message: "Could not delete Rule with id=" + id
    });
  }
};
