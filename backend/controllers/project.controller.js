const db = require("../models");
const Project = db.project;
const Op = db.Sequelize.Op;
const sendEmail = require("../utils/email.service");

function getTemplateLists(type) {
    switch (type) {
        case 'SCHOOL':
            return ['Curriculum Planning', 'Lesson Delivery', 'Student Assessment', 'Extracurricular'];
        case 'HOSPITAL':
            return ['Patient Admission', 'Triage', 'Treatment', 'Discharge'];
        case 'NGO':
            return ['Grant Proposal', 'Field Operations', 'Monitoring & Evaluation', 'Reporting'];
        case 'CONSTRUCTION':
            return ['Site Preparation', 'Foundation', 'Structure', 'Finishing'];
        case 'BUSINESS':
            return ['Leads', 'Negotiation', 'Closed Won', 'Post-Sales Support'];
        default:
            return ['To Do', 'In Progress', 'Done'];
    }
}

exports.create = (req, res) => {
  if (!req.body.title) {
    res.status(400).send({
      message: "Content can not be empty!"
    });
    return;
  }

  const project = {
    title: req.body.title,
    description: req.body.description,
    templateType: req.body.templateType,
    workspaceId: req.body.workspaceId,
    visibility: req.body.visibility
  };

  Project.create(project)
    .then(async data => {
      // Automatically add the creator as a member
      if (req.userId) {
          const user = await db.user.findByPk(req.userId);
          if (user) {
              await data.addMember(user);
          }
      }

      // Apply Template Logic
      if (req.body.templateType && req.body.templateType !== 'BLANK') {
          const lists = getTemplateLists(req.body.templateType);
          for (const listName of lists) {
              // Create default tasks/lists (Assuming we have a List model or using Task status as lists)
              // For this MVP, we will create dummy tasks to represent lists if we don't have a List model
              // Or if we are using 'status' as lists, we can't really create 'empty' lists easily without a List model.
              // Let's assume we create a few sample tasks to populate the board.
              
              await db.task.create({
                  title: `Sample: ${listName}`,
                  status: 'To-Do', // Default bucket
                  projectId: data.id,
                  description: `This is a placeholder for ${listName} activities.`
              });
          }
      }

      res.send(data);
    })
    .catch(err => {
      res.status(500).send({
        message:
          err.message || "Some error occurred while creating the Project."
      });
    });
};

exports.findAll = (req, res) => {
  const title = req.query.title;
  const userId = req.userId;
  
  const condition = title ? { title: { [Op.iLike]: `%${title}%` } } : {};

  Project.findAll({ 
    where: {
        [Op.and]: [
            condition,
            {
                [Op.or]: [
                    { '$workspace.userId$': userId },
                    { '$members.id$': userId }
                ]
            }
        ]
    },
    include: [
        {
            model: db.workspace,
            as: "workspace",
            attributes: ['userId'],
            required: false
        },
        {
            model: db.user,
            as: "members",
            attributes: ['id'],
            through: { attributes: [] },
            required: false
        }
    ]
  })
    .then(data => {
      res.send(data);
    })
    .catch(err => {
      res.status(500).send({
        message:
          err.message || "Some error occurred while retrieving projects."
      });
    });
};

exports.findOne = (req, res) => {
  const id = req.params.id;
  const userId = req.userId;

  Project.findOne({
      where: { id: id },
      include: [
          {
              model: db.workspace,
              as: "workspace",
              attributes: ['userId']
          },
          {
              model: db.user,
              as: "members",
              attributes: ['id', 'username', 'email'],
              through: { attributes: [] }
          }
      ]
  })
    .then(data => {
      if (data) {
          const isOwner = data.workspace && data.workspace.userId === userId;
          const isMember = data.members && data.members.some(m => m.id === userId);
          
          if (isOwner || isMember) {
              res.send(data);
          } else {
              res.status(403).send({
                  message: "Access denied. You are not a member of this project."
              });
          }
      } else {
        res.status(404).send({
          message: `Cannot find Project with id=${id}.`
        });
      }
    })
    .catch(err => {
      res.status(500).send({
        message: "Error retrieving Project with id=" + id
      });
    });
};

exports.update = (req, res) => {
  const id = req.params.id;

  Project.update(req.body, {
    where: { id: id }
  })
    .then(num => {
      if (num == 1) {
        res.send({
          message: "Project was updated successfully."
        });
      } else {
        res.send({
          message: `Cannot update Project with id=${id}. Maybe Project was not found or req.body is empty!`
        });
      }
    })
    .catch(err => {
      res.status(500).send({
        message: "Error updating Project with id=" + id
      });
    });
};

exports.inviteMember = async (req, res) => {
  const projectId = req.params.id;
  const { email } = req.body;

  if (!email) {
    return res.status(400).send({ message: "Email is required." });
  }

  try {
    const project = await Project.findByPk(projectId);
    if (!project) {
      return res.status(404).send({ message: "Project not found." });
    }

    // In a real app, you would generate a unique token and save it to a 'PendingInvites' table
    const inviteLink = `http://localhost:3000/accept-invite?projectId=${projectId}&email=${encodeURIComponent(email)}`;
    
    const subject = `You've been invited to join ${project.title} on ShebaBoard`;
    const text = `Hello,\n\nYou have been invited to join the project "${project.title}".\n\nClick here to accept the invitation: ${inviteLink}\n\nBest,\nShebaBoard Team`;

    await sendEmail(email, subject, text);

    res.send({ message: `Invitation sent to ${email}` });
  } catch (err) {
    console.error(err);
    res.status(500).send({ message: "Error sending invitation." });
  }
};

exports.joinProject = async (req, res) => {
  const projectId = req.params.id;
  const { email } = req.body;

  try {
    const project = await Project.findByPk(projectId);
    if (!project) {
      return res.status(404).send({ message: "Project not found." });
    }

    const user = await db.user.findOne({ where: { email: email } });
    if (!user) {
        return res.status(404).send({ message: "User not found. Please sign up first." });
    }

    await project.addMember(user);

    res.send({ message: "Successfully joined the project!" });
  } catch (err) {
    console.error(err);
    res.status(500).send({ message: "Error joining project." });
  }
};
