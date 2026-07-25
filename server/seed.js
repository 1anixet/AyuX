const { sequelize, User, Medicine, Prescription, Order, LabReport } = require('./models');
const { doctors, patients, medicines, initialPrescriptions, initialOrders, labReports } = require('../src/data/store');

const seedDatabase = async () => {
  try {
    await sequelize.sync({ force: true });
    console.log('Database synced & cleared.');

    // Seed Doctors
    for (const d of doctors) {
      await User.create({
        id: d.id,
        identifier: d.id.toLowerCase() + '@medilink.in', // fallback email
        password: 'doctor123',
        role: 'doctor',
        name: d.name,
        specialization: d.specialization,
        hospital: d.hospital,
        regNo: d.regNo,
        credits: d.credits,
      });
    }

    // Seed Patients
    for (const p of patients) {
      await User.create({
        id: p.id,
        identifier: p.mobile,
        password: 'patient123',
        role: 'patient',
        name: p.name,
        dob: p.dob,
        bloodGroup: p.bloodGroup,
        conditions: p.conditions,
        address: p.address,
        emergencyContact: p.emergencyContact,
      });
    }

    // Seed Pharmacy
    await User.create({
      id: 'PH001',
      identifier: 'PH001',
      password: 'pharma123',
      role: 'pharmacy',
      name: 'MediLink Pharmacy',
    });

    // Admin (Extra, for testing admin portal later)
    await User.create({
      id: 'ADM001',
      identifier: 'admin',
      password: 'admin123',
      role: 'admin',
      name: 'System Admin',
    });

    console.log('Users seeded.');

    // Seed Medicines
    for (const m of medicines) {
      await Medicine.create(m);
    }
    console.log('Medicines seeded.');

    // Seed Prescriptions
    for (const rx of initialPrescriptions) {
      await Prescription.create({
        ...rx,
        date: new Date(rx.date),
        followUpDate: rx.followUpDate ? new Date(rx.followUpDate) : null,
      });
    }
    console.log('Prescriptions seeded.');

    // Seed Orders
    for (const o of initialOrders) {
      await Order.create({
        ...o,
        pharmacyId: 'PH001',
        orderedAt: new Date(o.orderedAt),
      });
    }
    console.log('Orders seeded.');

    // Seed Lab Reports
    for (const l of labReports) {
      await LabReport.create({
        ...l,
        date: new Date(l.date),
      });
    }
    console.log('Lab Reports seeded.');

    console.log('Seeding completed successfully!');
    process.exit(0);
  } catch (err) {
    console.error('Failed to seed database:', err);
    process.exit(1);
  }
};

seedDatabase();
