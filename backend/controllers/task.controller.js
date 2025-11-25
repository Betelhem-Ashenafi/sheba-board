const db = require("../models");
const Task = db.task;
const User = db.user;
const ActivityLog = db.activityLog;
const Op = db.Sequelize.Op;
const aiService = require('../services/ai.service');
const n8nService = require('../services/n8n.service');
const emailService = require('../services/email.service');
const smsService = require('../services/sms.service');

exports.create = (req, res) => {
  if (!req.body.title) {
    res.status(400).send({
      message: "Content can not be empty!"
    });
    return;
  }

  const task = {
    title: req.body.title,
    description: req.body.description,
    status: req.body.status || "To-Do",
    priority: req.body.priority,
    deadline: req.body.deadline,
    projectId: req.body.project ? req.body.project.id : null
  };

  Task.create(task)
    .then(async data => {
      // Log activity
      ActivityLog.create({
          action: 'CREATED',
          details: `Created task "${task.title}"`,
          taskId: data.id,
          userId: req.userId
      });

      // Execute Automation Rules
      if (task.projectId) {
        try {
            const rules = await db.rule.findAll({ 
                where: { 
                    projectId: task.projectId, 
                    isActive: true, 
                    triggerType: 'TASK_CREATED' 
                } 
            });
            
            for (const rule of rules) {
                if (rule.actionType === 'SET_PRIORITY') {
                    await data.update({ priority: rule.actionValue });
                }
                // Add more actions as needed
            }
        } catch (ruleErr) {
            console.error("Error executing rules:", ruleErr);
        }
      }

      // Return the potentially updated task
      const finalTask = await Task.findByPk(data.id);

      // Trigger n8n Webhook
      n8nService.notifyTaskCreated(finalTask);

      res.send(finalTask);
    })
    .catch(err => {
      res.status(500).send({
        message:
          err.message || "Some error occurred while creating the Task."
      });
    });
};

exports.findAll = (req, res) => {
  const title = req.query.title;
  var condition = title ? { title: { [Op.iLike]: `%${title}%` } } : null;

  Task.findAll({
    where: condition,
    include: [
      {
        model: User,
        as: "users",
        attributes: ["id", "username", "email"],
        through: {
          attributes: [],
        }
      }
    ]
  })
    .then(data => {
      res.send(data);
    })
    .catch(err => {
      res.status(500).send({
        message:
          err.message || "Some error occurred while retrieving tasks."
      });
    });
};

exports.updatePosition = (req, res) => {
  const id = req.params.id;
  const { status, position } = req.body;

  Task.update({ status, position }, {
    where: { id: id }
  })
    .then(async num => {
      if (num == 1) {
        // Log activity
        ActivityLog.create({
            action: 'MOVED',
            details: `Moved task to ${status}`,
            taskId: id,
            userId: req.userId
        });

        // Execute Automation Rules
        try {
            const task = await Task.findByPk(id);
            if (task && task.projectId) {
                const rules = await db.rule.findAll({ 
                    where: { 
                        projectId: task.projectId, 
                        isActive: true, 
                        triggerType: 'TASK_MOVED',
                        triggerValue: status
                    } 
                });
                
                for (const rule of rules) {
                    if (rule.actionType === 'SET_PRIORITY') {
                        await task.update({ priority: rule.actionValue });
                    }
                }
            }
        } catch (ruleErr) {
            console.error("Error executing rules:", ruleErr);
        }

        res.send({
          message: "Task position updated successfully."
        });
      } else {
        res.send({
          message: `Cannot update Task with id=${id}. Maybe Task was not found or req.body is empty!`
        });
      }
    })
    .catch(err => {
      res.status(500).send({
        message: "Error updating Task with id=" + id
      });
    });
};

exports.update = async (req, res) => {
  const id = req.params.id;
  const { assignees, ...updateData } = req.body;

  try {
    const task = await Task.findByPk(id);

    if (!task) {
      return res.status(404).send({
        message: `Cannot update Task with id=${id}. Task not found!`
      });
    }

    // Update task fields if there are any (excluding assignees)
    if (Object.keys(updateData).length > 0) {
        await task.update(updateData);
    }

    // Update assignees if provided
    if (assignees && Array.isArray(assignees)) {
        await task.setUsers(assignees);
        
        // Send email notifications to new assignees
        try {
            const users = await User.findAll({
                where: {
                    id: { [Op.in]: assignees }
                }
            });
            
            const project = await db.project.findByPk(task.projectId);
            const projectName = project ? project.name : 'ShebaBoard Project';

            for (const user of users) {
                console.log(`[DEBUG] Processing notification for user: ${user.username}`);
                emailService.sendAssignmentEmail(user.email, task.title, projectName);
                if (user.phoneNumber) {
                    console.log(`[DEBUG] Sending SMS to ${user.phoneNumber}`);
                    smsService.sendSMS(user.phoneNumber, `You have been assigned to task: ${task.title} in project: ${projectName}`);
                } else {
                    console.log(`[DEBUG] No phone number for user ${user.username}`);
                }
            }
        } catch (emailErr) {
            console.error("Failed to send assignment emails", emailErr);
        }
    }

    // Log activity
    ActivityLog.create({
        action: 'UPDATED',
        details: 'Updated task details',
        taskId: id,
        userId: req.userId
    });

    // Trigger n8n Webhook if status changed to Done
    if (req.body.status === 'Done') {
        n8nService.notifyTaskCompleted(task);
    }

    res.send({
      message: "Task was updated successfully."
    });
  } catch (err) {
    console.error(err);
    res.status(500).send({
      message: "Error updating Task with id=" + id
    });
  }
};

exports.delete = (req, res) => {
  const id = req.params.id;

  Task.destroy({
    where: { id: id }
  })
    .then(num => {
      if (num == 1) {
        res.send({
          message: "Task was deleted successfully!"
        });
      } else {
        res.send({
          message: `Cannot delete Task with id=${id}. Maybe Task was not found!`
        });
      }
    })
    .catch(err => {
      res.status(500).send({
        message: "Could not delete Task with id=" + id
      });
    });
};

exports.assignUser = (req, res) => {
  const taskId = req.params.id;
  const userId = req.body.userId;

  Task.findByPk(taskId)
    .then((task) => {
      if (!task) {
        res.status(404).send({ message: "Task not found" });
        return;
      }
      User.findByPk(userId).then((user) => {
        if (!user) {
          res.status(404).send({ message: "User not found" });
          return;
        }
        task.addUser(user).then(() => {
            // Log activity
            ActivityLog.create({
                action: 'ASSIGNED',
                details: `Assigned user ${user.username}`,
                taskId: taskId,
                userId: req.userId
            });

            // Trigger SMS Notification
            if (user.phoneNumber) {
                smsService.sendSMS(user.phoneNumber, `You have been assigned to task: ${task.title}`);
                // n8nService.sendSMSNotification(user.phoneNumber, `You have been assigned to task: ${task.title}`);
            }

            res.send({ message: "User assigned successfully!" });
        });
      });
    })
    .catch((err) => {
      res.status(500).send({
        message: "Error assigning user to task: " + err.message,
      });
    });
};

exports.removeUser = (req, res) => {
  const taskId = req.params.id;
  const userId = req.body.userId;

  Task.findByPk(taskId)
    .then((task) => {
      if (!task) {
        res.status(404).send({ message: "Task not found" });
        return;
      }
      User.findByPk(userId).then((user) => {
        if (!user) {
          res.status(404).send({ message: "User not found" });
          return;
        }
        task.removeUser(user).then(() => {
             // Log activity
             ActivityLog.create({
                action: 'UNASSIGNED',
                details: `Removed user ${user.username}`,
                taskId: taskId,
                userId: req.userId
            });
            res.send({ message: "User removed successfully!" });
        });
      });
    })
    .catch((err) => {
      res.status(500).send({
        message: "Error removing user from task: " + err.message,
      });
    });
};

exports.aiAssist = async (req, res) => {
  try {
    const { type, context } = req.body; // type: 'summarize', 'translate', 'suggest'
    
    let result;
    switch (type) {
      case 'summarize':
        result = await aiService.summarizeTask(context);
        break;
      case 'translate':
        result = await aiService.translateToAmharic(context);
        break;
      default:
        result = await aiService.generateText(context);
    }

    res.send({ result });
  } catch (error) {
    res.status(500).send({ message: error.message });
  }
};
