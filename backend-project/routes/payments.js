const express = require('express');
const router = express.Router();
const Payment = require('../models/Payment');
const ServiceRecord = require('../models/ServiceRecord');
const { requireAuth } = require('../middleware/auth');

// POST /api/payments - Insert only
router.post('/', requireAuth, async (req, res) => {
  try {
    const { serviceRecord, paymentDate, receivedBy } = req.body;
    if (!serviceRecord || !paymentDate || !receivedBy)
      return res.status(400).json({ message: 'serviceRecord, paymentDate and receivedBy are required.' });

    const record = await ServiceRecord.findById(serviceRecord).populate('service');
    if (!record) return res.status(404).json({ message: 'Service record not found.' });

    const existingPayment = await Payment.findOne({ serviceRecord });
    if (existingPayment)
      return res.status(409).json({ message: 'Payment has already been recorded for this service record.' });

    const payment = new Payment({ serviceRecord, paymentDate, receivedBy });
    await payment.save();

    record.paymentDate = paymentDate;
    record.paymentStatus = record.amountPaid >= record.service.servicePrice ? 'Fully Paid' : 'Partially Paid';
    await record.save();

    const populatedPayment = await payment.populate({
      path: 'serviceRecord',
      populate: [{ path: 'car' }, { path: 'service' }]
    });
    res.status(201).json({ message: 'Payment recorded successfully.', payment: populatedPayment });
  } catch (err) {
    if (err.name === 'CastError') return res.status(400).json({ message: 'Invalid service record ID.' });
    res.status(500).json({ message: 'Server error.', error: err.message });
  }
});

// GET /api/payments
router.get('/', requireAuth, async (req, res) => {
  try {
    const payments = await Payment.find()
      .populate({ path: 'serviceRecord', populate: [{ path: 'car' }, { path: 'service' }] })
      .sort({ createdAt: -1 });
    res.json(payments);
  } catch (err) {
    res.status(500).json({ message: 'Server error.', error: err.message });
  }
});

module.exports = router;
