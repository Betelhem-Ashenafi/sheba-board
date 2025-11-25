module.exports = (sequelize, Sequelize) => {
  const Project = sequelize.define("projects", {
    title: {
      type: Sequelize.STRING
    },
    description: {
      type: Sequelize.STRING
    },
    templateType: {
      type: Sequelize.STRING
    },
    visibility: {
      type: Sequelize.STRING, // 'Private', 'Workspace', 'Public'
      defaultValue: 'Workspace'
    }
  });

  return Project;
};
