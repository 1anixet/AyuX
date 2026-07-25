const { Medicine } = require('../models');

exports.getMedicines = async (req, res) => {
  try {
    const medicines = await Medicine.findAll();
    res.json(medicines);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching medicines' });
  }
};
