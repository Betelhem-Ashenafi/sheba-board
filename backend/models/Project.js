const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Project = sequelize.define('Project', {
    id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true
    },
    title: {
        type: DataTypes.STRING,
        allowNull: false
    },
    description: {
        type: DataTypes.TEXT
    },
    templateType: {
        type: DataTypes.STRING, // SCHOOL, HOSPITAL, NGO, etc.
        defaultValue: 'GENERAL'
    }
});

module.exports = Project;
