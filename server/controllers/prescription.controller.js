const { Prescription, User, Order } = require('../models');

exports.getPrescriptions = async (req, res) => {
  try {
    let whereClause = {};
    if (req.user.role === 'patient') {
      whereClause.patientId = req.user.id;
    } else if (req.user.role === 'doctor') {
      whereClause.doctorId = req.user.id;
    }

    const prescriptions = await Prescription.findAll({
      where: whereClause,
      include: [
        { model: User, as: 'doctor', attributes: ['name', 'specialization', 'hospital'] },
        { model: User, as: 'patient', attributes: ['name', 'dob', 'bloodGroup', 'address'] },
        { model: Order, attributes: ['id', 'status'] }
      ],
      order: [['createdAt', 'DESC']]
    });

    res.json(prescriptions);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error fetching prescriptions' });
  }
};

exports.getPrescriptionById = async (req, res) => {
  try {
    const rx = await Prescription.findByPk(req.params.id, {
      include: [
        { model: User, as: 'doctor', attributes: ['name', 'specialization', 'hospital', 'regNo'] },
        { model: User, as: 'patient', attributes: ['name', 'dob', 'bloodGroup', 'address'] },
      ]
    });
    if (!rx) return res.status(404).json({ message: 'Prescription not found' });
    res.json(rx);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching prescription' });
  }
};

exports.createPrescription = async (req, res) => {
  try {
    const { patientId, diagnosis, isEmergency, singleUse, notes, followUpDate, medicines } = req.body;
    
    const count = await Prescription.count();
    const id = 'RX' + String(count + 1).padStart(3, '0');

    const prescription = await Prescription.create({
      id,
      patientId,
      doctorId: req.user.id,
      date: new Date(),
      diagnosis,
      isEmergency,
      singleUse,
      status: 'active',
      notes,
      followUpDate,
      medicines
    });

    // Reward Doctor
    const doctor = await User.findByPk(req.user.id);
    doctor.credits += 15;
    await doctor.save();

    res.status(201).json(prescription);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error creating prescription' });
  }
};
