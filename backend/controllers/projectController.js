const { Project, Task } = require('../models');

exports.getAllProjects = async (req, res) => {
  try {
    const projects = await Project.findAll();
    res.json(projects);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
};

exports.createProject = async (req, res) => {
  try {
    const { title, description, templateType } = req.body;
    const project = await Project.create({
      title,
      description,
      templateType,
      UserId: req.user.user.id // Set owner
    });
    res.json(project);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
};
