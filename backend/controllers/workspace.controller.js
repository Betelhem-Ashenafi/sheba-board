const db = require("../models");
const Workspace = db.workspace;
const Project = db.project;
const ActivityLog = db.activityLog;
const Op = db.Sequelize.Op;

exports.create = (req, res) => {
  if (!req.body.name) {
    res.status(400).send({
      message: "Content can not be empty!"
    });
    return;
  }

  const workspace = {
    name: req.body.name,
    description: req.body.description,
    type: req.body.type,
    userId: req.userId // From authJwt middleware
  };

  Workspace.create(workspace)
    .then(data => {
      // Log activity
      ActivityLog.create({
        action: 'WORKSPACE_CREATED',
        details: `Created workspace "${workspace.name}"`,
        userId: req.userId
      });
      res.send(data);
    })
    .catch(err => {
      res.status(500).send({
        message:
          err.message || "Some error occurred while creating the Workspace."
      });
    });
};

exports.findAll = (req, res) => {
  const userId = req.userId;
  const name = req.query.name;
  
  let condition = { userId: userId };
  if (name) {
    condition.name = { [Op.iLike]: `%${name}%` };
  }
  
  Workspace.findAll({ 
      where: condition,
      include: ["projects"]
    })
    .then(data => {
      res.send(data);
    })
    .catch(err => {
      res.status(500).send({
        message:
          err.message || "Some error occurred while retrieving workspaces."
      });
    });
};

exports.findOne = (req, res) => {
  const id = req.params.id;

  Workspace.findByPk(id, { include: ["projects"] })
    .then(data => {
      if (data) {
        res.send(data);
      } else {
        res.status(404).send({
          message: `Cannot find Workspace with id=${id}.`
        });
      }
    })
    .catch(err => {
      res.status(500).send({
        message: "Error retrieving Workspace with id=" + id
      });
    });
};

exports.update = (req, res) => {
  const id = req.params.id;

  Workspace.update(req.body, {
    where: { id: id }
  })
    .then(num => {
      if (num == 1) {
        res.send({
          message: "Workspace was updated successfully."
        });
      } else {
        res.send({
          message: `Cannot update Workspace with id=${id}. Maybe Workspace was not found or req.body is empty!`
        });
      }
    })
    .catch(err => {
      res.status(500).send({
        message: "Error updating Workspace with id=" + id
      });
    });
};

exports.delete = (req, res) => {
  const id = req.params.id;

  Workspace.destroy({
    where: { id: id }
  })
    .then(num => {
      if (num == 1) {
        res.send({
          message: "Workspace was deleted successfully!"
        });
      } else {
        res.send({
          message: `Cannot delete Workspace with id=${id}. Maybe Workspace was not found!`
        });
      }
    })
    .catch(err => {
      res.status(500).send({
        message: "Could not delete Workspace with id=" + id
      });
    });
};
