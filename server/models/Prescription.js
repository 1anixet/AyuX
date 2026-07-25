module.exports = (sequelize, DataTypes) => {
  const Prescription = sequelize.define('Prescription', {
    id: {
      type: DataTypes.STRING,
      primaryKey: true,
    },
    patientId: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    doctorId: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    date: {
      type: DataTypes.DATEONLY,
      allowNull: false,
    },
    diagnosis: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    isEmergency: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
    singleUse: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
    status: {
      type: DataTypes.STRING,
      defaultValue: 'active',
    },
    notes: {
      type: DataTypes.TEXT,
    },
    followUpDate: {
      type: DataTypes.DATEONLY,
    },
    medicines: {
      type: DataTypes.JSON, // Storing medicine dosage array directly
    },
    orderId: {
      type: DataTypes.STRING,
    }
  });
  return Prescription;
};
