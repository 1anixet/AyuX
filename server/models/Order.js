module.exports = (sequelize, DataTypes) => {
  const Order = sequelize.define('Order', {
    id: {
      type: DataTypes.STRING,
      primaryKey: true,
    },
    prescriptionId: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    patientId: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    pharmacyId: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    status: {
      type: DataTypes.STRING, // ordered, processing, dispatched, delivered
      defaultValue: 'ordered',
    },
    isEmergency: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
    orderedAt: {
      type: DataTypes.DATE,
    },
    address: {
      type: DataTypes.STRING,
    },
    totalItems: {
      type: DataTypes.INTEGER,
    },
    timeline: {
      type: DataTypes.JSON,
    }
  });
  return Order;
};
