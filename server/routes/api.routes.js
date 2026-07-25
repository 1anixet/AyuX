const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middlewares/auth');

const prescriptionController = require('../controllers/prescription.controller');
const orderController = require('../controllers/order.controller');
const medicineController = require('../controllers/medicine.controller');
const userController = require('../controllers/user.controller');

// Users
router.get('/users/doctors', protect, userController.getDoctors);
router.get('/users/patients', protect, userController.getPatients);

// Medicines
router.get('/medicines', protect, medicineController.getMedicines);

// Prescriptions
router.get('/prescriptions', protect, prescriptionController.getPrescriptions);
router.post('/prescriptions', protect, authorize('doctor'), prescriptionController.createPrescription);
router.get('/prescriptions/:id', protect, prescriptionController.getPrescriptionById);

// Orders
router.get('/orders', protect, orderController.getOrders);
router.post('/orders', protect, authorize('patient'), orderController.createOrder);
router.patch('/orders/:id/status', protect, authorize('pharmacy'), orderController.updateOrderStatus);

module.exports = router;
