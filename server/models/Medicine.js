module.exports = (sequelize, DataTypes) => {
  const Medicine = sequelize.define('Medicine', {
    id: {
      type: DataTypes.STRING,
      primaryKey: true,
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    category: {
      type: DataTypes.STRING,
      allowNull: false,
    },
  });
  return Medicine;
};
