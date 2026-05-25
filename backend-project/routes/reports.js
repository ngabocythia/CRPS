const express = require('express');
const router = express.Router();
const ServiceRecord = require('../models/ServiceRecord');
const { requireAuth } = require('../middleware/auth');

// GET /api/reports/service-bill/:id - Service Bill for one record
router.get('/service-bill/:id', requireAuth, async (req, res) => {
  try {
    const record = await ServiceRecord.findById(req.params.id)
      .populate('car')
      .populate('service');
    if (!record) return res.status(404).json({ message: 'Record not found.' });

    const bill = {
      plateNumber: record.car?.plateNumber || 'Deleted car',
      serviceName: record.service?.serviceName || 'Deleted service',
      serviceDate: record.serviceDate,
      servicePrice: record.service?.servicePrice || 0,
      amountPaid: record.amountPaid,
      paymentStatus: record.paymentStatus,
      paymentDate: record.paymentDate
    };
    res.json(bill);
  } catch (err) {
    res.status(500).json({ message: 'Server error.', error: err.message });
  }
});

// GET /api/reports/daily-payment?date=YYYY-MM-DD - Daily Service Payment Report
router.get('/daily-payment', requireAuth, async (req, res) => {
  try {
    const { date } = req.query;
    let filter = {};
    if (date) {
      const start = new Date(date);
      start.setHours(0, 0, 0, 0);
      const end = new Date(date);
      end.setHours(23, 59, 59, 999);
      filter.paymentDate = { $gte: start, $lte: end };
    }

    const records = await ServiceRecord.find(filter)
      .populate('car')
      .populate('service')
      .sort({ serviceDate: -1 });

    const report = records.map(r => ({
      plateNumber: r.car?.plateNumber || 'Deleted car',
      serviceName: r.service?.serviceName || 'Deleted service',
      serviceDate: r.serviceDate,
      paymentDate: r.paymentDate,
      amountPaid: r.amountPaid
    }));

    res.json(report);
  } catch (err) {
    res.status(500).json({ message: 'Server error.', error: err.message });
  }
});

// GET /api/reports/all-bills - All service bills
router.get('/all-bills', requireAuth, async (req, res) => {
  try {
    const records = await ServiceRecord.find()
      .populate('car')
      .populate('service')
      .sort({ serviceDate: -1 });

    const bills = records.map(r => ({
      _id: r._id,
      plateNumber: r.car?.plateNumber || 'Deleted car',
      serviceName: r.service?.serviceName || 'Deleted service',
      serviceDate: r.serviceDate,
      servicePrice: r.service?.servicePrice || 0,
      amountPaid: r.amountPaid,
      paymentStatus: r.paymentStatus,
      paymentDate: r.paymentDate
    }));

    res.json(bills);
  } catch (err) {
    res.status(500).json({ message: 'Server error.', error: err.message });
  }
});

module.exports = router;
