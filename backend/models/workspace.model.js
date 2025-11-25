module.exports = (sequelize, Sequelize) => {
  const Workspace = sequelize.define("workspaces", {
    name: {
      type: Sequelize.STRING
    },
    description: {
      type: Sequelize.STRING
    },
    type: {
      type: Sequelize.STRING // e.g., 'Engineering', 'Sales', 'Education', 'Small Business'
    }
  });

  return Workspace;
};
