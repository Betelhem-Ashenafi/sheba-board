module.exports = (sequelize, Sequelize) => {
  const Organization = sequelize.define("organizations", {
    name: {
      type: Sequelize.STRING
    },
    sector: {
      type: Sequelize.STRING
    }
  });

  return Organization;
};
