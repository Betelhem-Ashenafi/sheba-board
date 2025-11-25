const db = require("../models");
const Comment = db.comment;
const ActivityLog = db.activityLog;

exports.create = (req, res) => {
  if (!req.body.content) {
    res.status(400).send({
      message: "Content can not be empty!"
    });
    return;
  }

  const comment = {
    content: req.body.content,
    taskId: req.body.taskId,
    userId: req.userId
  };

  Comment.create(comment)
    .then(data => {
      // Log activity
      ActivityLog.create({
          action: 'COMMENTED',
          details: 'Added a comment',
          taskId: req.body.taskId,
          userId: req.userId
      });

      // Return comment with user info
      return Comment.findByPk(data.id, {
          include: ["user"]
      });
    })
    .then(data => {
        res.send(data);
    })
    .catch(err => {
      res.status(500).send({
        message:
          err.message || "Some error occurred while creating the Comment."
      });
    });
};

exports.findAllByTask = (req, res) => {
  const taskId = req.params.taskId;

  Comment.findAll({ 
      where: { taskId: taskId },
      include: ["user"],
      order: [['createdAt', 'DESC']]
    })
    .then(data => {
      res.send(data);
    })
    .catch(err => {
      res.status(500).send({
        message:
          err.message || "Some error occurred while retrieving comments."
      });
    });
};
