module.exports = (sequelize, DataTypes) => {
  const LabReport = sequelize.define('LabReport', {
    id: {
      type: DataTypes.STRING,
      primaryKey: true,
    },
    patientId: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    date: {
      type: DataTypes.DATEONLY,
      allowNull: false,
    },
    lab: {
      type: DataTypes.STRING,
    },
    type: {
      type: DataTypes.STRING,
    },
    summary: {
      type: DataTypes.TEXT,
    }
  });
  return LabReport;
};
