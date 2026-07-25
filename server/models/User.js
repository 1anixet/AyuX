const bcrypt = require('bcryptjs');

module.exports = (sequelize, DataTypes) => {
  const User = sequelize.define('User', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    identifier: { // Email, Mobile, or Pharmacy Code
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
    },
    password: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    role: {
      type: DataTypes.ENUM('doctor', 'patient', 'pharmacy', 'admin'),
      allowNull: false,
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    // Doctor Specific Fields
    specialization: { type: DataTypes.STRING },
    hospital: { type: DataTypes.STRING },
    regNo: { type: DataTypes.STRING },
    credits: { type: DataTypes.INTEGER, defaultValue: 0 },
    
    // Patient Specific Fields
    dob: { type: DataTypes.DATEONLY },
    bloodGroup: { type: DataTypes.STRING },
    conditions: { type: DataTypes.JSON, defaultValue: [] },
    address: { type: DataTypes.STRING },
    emergencyContact: { type: DataTypes.STRING },

    // Pharmacy
    pharmacyCode: { type: DataTypes.STRING },
  }, {
    hooks: {
      beforeCreate: async (user) => {
        if (user.password) {
          const salt = await bcrypt.genSalt(10);
          user.password = await bcrypt.hash(user.password, salt);
        }
      },
      beforeUpdate: async (user) => {
        if (user.changed('password')) {
          const salt = await bcrypt.genSalt(10);
          user.password = await bcrypt.hash(user.password, salt);
        }
      }
    }
  });

  // Method to check password
  User.prototype.matchPassword = async function(enteredPassword) {
    return await bcrypt.compare(enteredPassword, this.password);
  };

  return User;
};
