const { Order, Prescription, User } = require('../models');

exports.getOrders = async (req, res) => {
  try {
    let whereClause = {};
    if (req.user.role === 'patient') {
      whereClause.patientId = req.user.id;
    } else if (req.user.role === 'pharmacy') {
      whereClause.pharmacyId = req.user.id; // or omit if global pharmacy
    }

    const orders = await Order.findAll({
      where: whereClause,
      include: [
        { model: User, as: 'patient', attributes: ['name', 'mobile', 'address'] },
        { model: Prescription, attributes: ['diagnosis', 'medicines', 'singleUse'] }
      ],
      order: [['createdAt', 'DESC']]
    });

    res.json(orders);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error fetching orders' });
  }
};

exports.createOrder = async (req, res) => {
  try {
    const { prescriptionId, address, isEmergency } = req.body;

    const rx = await Prescription.findByPk(prescriptionId);
    if (!rx) return res.status(404).json({ message: 'Prescription not found' });
    if (rx.patientId !== req.user.id) return res.status(403).json({ message: 'Not authorized for this prescription' });
    if (rx.singleUse && rx.orderId) return res.status(400).json({ message: 'Single-use prescription already fulfilled' });

    const count = await Order.count();
    const id = 'ORD' + String(count + 1).padStart(3, '0');

    const timeline = [
      { status: 'ordered', label: 'Order Placed', time: new Date() }
    ];

    const order = await Order.create({
      id,
      prescriptionId,
      patientId: req.user.id,
      pharmacyId: 'PH001',
      status: 'ordered',
      isEmergency,
      orderedAt: new Date(),
      address,
      totalItems: rx.medicines ? rx.medicines.length : 0,
      timeline
    });

    rx.orderId = id;
    rx.status = 'ordered';
    await rx.save();

    res.status(201).json(order);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error creating order' });
  }
};

exports.updateOrderStatus = async (req, res) => {
  try {
    const { status } = req.body; // processing, dispatched, delivered
    const order = await Order.findByPk(req.params.id, { include: [Prescription] });
    
    if (!order) return res.status(404).json({ message: 'Order not found' });

    const timeline = order.timeline || [];
    timeline.push({ status, label: status, time: new Date() });

    order.status = status;
    order.timeline = timeline;
    await order.save();

    if (status === 'delivered') {
      const rx = order.Prescription;
      if (rx) {
        rx.status = rx.singleUse ? 'completed' : 'delivered';
        await rx.save();
      }
    }

    res.json(order);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error updating order' });
  }
};
