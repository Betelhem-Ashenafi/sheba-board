const db = require("../models");
const Attachment = db.attachment;
const ActivityLog = db.activityLog;

exports.upload = (req, res) => {
  if (!req.file) {
    return res.status(400).send({ message: "Please upload a file!" });
  }

  const attachment = {
    filename: req.file.filename,
    originalName: req.file.originalname,
    path: '/uploads/' + req.file.filename,
    mimetype: req.file.mimetype,
    size: req.file.size,
    taskId: req.body.taskId,
    userId: req.userId
  };

  Attachment.create(attachment)
    .then(data => {
       // Log activity
       ActivityLog.create({
        action: 'ATTACHMENT_ADDED',
        details: `Uploaded file ${data.originalName}`,
        taskId: req.body.taskId,
        userId: req.userId
      });
      res.send(data);
    })
    .catch(err => {
      res.status(500).send({
        message:
          err.message || "Some error occurred while creating the Attachment."
      });
    });
};

exports.findAllByTask = (req, res) => {
  const taskId = req.params.taskId;

  Attachment.findAll({ where: { taskId: taskId } })
    .then(data => {
      res.send(data);
    })
    .catch(err => {
      res.status(500).send({
        message:
          err.message || "Some error occurred while retrieving attachments."
      });
    });
};

exports.findAll = (req, res) => {
    console.log("Attachment.findAll called by user:", req.userId);
    
    Attachment.findAll({
        include: [{
            model: db.task,
            as: 'task',
            required: false,
            include: [{
                model: db.project,
                as: 'project',
                required: false
            }]
        }, {
            model: db.user,
            as: 'user',
            attributes: ['id', 'username'],
            required: false
        }],
        order: [['createdAt', 'DESC']]
    })
    .then(data => {
        console.log(`Found ${data.length} attachments`);
        res.send(data);
    })
    .catch(err => {
        console.error("Error in Attachment.findAll:", err);
        res.status(500).send({
            message: err.message || "Some error occurred while retrieving documents."
        });
    });
};

exports.delete = (req, res) => {
    const id = req.params.id;

    Attachment.destroy({
      where: { id: id }
    })
      .then(num => {
        if (num == 1) {
          res.send({
            message: "Attachment was deleted successfully!"
          });
        } else {
          res.send({
            message: `Cannot delete Attachment with id=${id}. Maybe Attachment was not found!`
          });
        }
      })
      .catch(err => {
        res.status(500).send({
          message: "Could not delete Attachment with id=" + id
        });
      });
  };
