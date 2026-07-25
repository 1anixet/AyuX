const { Sequelize, DataTypes } = require('sequelize');
const path = require('path');

// Initialize SQLite Database (PostgreSQL-ready schema)
const sequelize = new Sequelize({
  dialect: 'sqlite',
  storage: path.join(__dirname, '..', 'ayux.sqlite'),
  logging: false,
});

const User = require('./User')(sequelize, DataTypes);
const Medicine = require('./Medicine')(sequelize, DataTypes);
const Prescription = require('./Prescription')(sequelize, DataTypes);
const Order = require('./Order')(sequelize, DataTypes);
const LabReport = require('./LabReport')(sequelize, DataTypes);

const db = {
  sequelize,
  Sequelize,
  User,
  Medicine,
  Prescription,
  Order,
  LabReport
};

// Setup Associations
User.hasMany(Prescription, { foreignKey: 'doctorId', as: 'doctorPrescriptions' });
User.hasMany(Prescription, { foreignKey: 'patientId', as: 'patientPrescriptions' });
Prescription.belongsTo(User, { foreignKey: 'doctorId', as: 'doctor' });
Prescription.belongsTo(User, { foreignKey: 'patientId', as: 'patient' });

User.hasMany(Order, { foreignKey: 'patientId', as: 'patientOrders' });
Order.belongsTo(User, { foreignKey: 'patientId', as: 'patient' });

Prescription.hasOne(Order, { foreignKey: 'prescriptionId' });
Order.belongsTo(Prescription, { foreignKey: 'prescriptionId' });

module.exports = db;
