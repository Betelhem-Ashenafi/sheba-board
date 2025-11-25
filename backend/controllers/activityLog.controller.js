const db = require("../models");
const ActivityLog = db.activityLog;
const Task = db.task;
const Project = db.project;

exports.getRecent = (req, res) => {
  ActivityLog.findAll({
    limit: 10,
    order: [['createdAt', 'DESC']],
    include: [
      { model: db.user, as: "user", attributes: ['id', 'username'] },
      { 
        model: Task, 
        as: "task", 
        attributes: ['id', 'title'],
        include: [{ model: Project, as: "project", attributes: ['id', 'title'] }]
      }
    ]
  })
  .then(data => {
    res.send(data);
  })
  .catch(err => {
    res.status(500).send({
      message: err.message || "Some error occurred while retrieving recent activity."
    });
  });
};

exports.findAllByTask = (req, res) => {
  const taskId = req.params.taskId;

  ActivityLog.findAll({ 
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
          err.message || "Some error occurred while retrieving activity logs."
      });
    });
};

exports.findAllByProject = (req, res) => {
    const projectId = req.params.projectId;
    const userId = req.query.userId;

    let includeOptions = [
        { model: db.user, as: "user", attributes: ['id', 'username'] },
        { 
            model: Task, 
            as: "task", 
            attributes: ['id', 'title'],
            where: { projectId: projectId },
            required: true // This ensures we only get logs for tasks in this project
        }
    ];

    let whereCondition = {};
    if (userId) {
        whereCondition.userId = userId;
    }

    ActivityLog.findAll({
        where: whereCondition,
        include: includeOptions,
        order: [['createdAt', 'DESC']]
    })
    .then(data => {
        res.send(data);
    })
    .catch(err => {
        res.status(500).send({
            message: err.message || "Some error occurred while retrieving project activity logs."
        });
    });
};
