const express = require('express');
const router = express.Router();
const Car = require('../models/Car');
const Service = require('../models/Service');
const ServiceRecord = require('../models/ServiceRecord');
const Payment = require('../models/Payment');
const { requireAuth } = require('../middleware/auth');

function getPaymentStatus(amountPaid, servicePrice) {
  if (amountPaid <= 0) return 'Not Paid';
  if (amountPaid < servicePrice) return 'Partially Paid';
  return 'Fully Paid';
}

function isInvalidIdError(error) {
  return error.name === 'CastError';
}

// POST /api/service-records - Insert
router.post('/', requireAuth, async (req, res) => {
  try {
    const { car, service, serviceDate, amountPaid, paymentDate } = req.body;
    if (!car || !service || !serviceDate || amountPaid === undefined)
      return res.status(400).json({ message: 'car, service, serviceDate and amountPaid are required.' });

    const parsedAmount = Number(amountPaid);
    if (Number.isNaN(parsedAmount) || parsedAmount < 0)
      return res.status(400).json({ message: 'Amount paid must be a positive number.' });

    const [existingCar, existingService] = await Promise.all([
      Car.findById(car),
      Service.findById(service)
    ]);
    if (!existingCar) return res.status(404).json({ message: 'Selected car was not found.' });
    if (!existingService) return res.status(404).json({ message: 'Selected service was not found.' });
    if (parsedAmount > existingService.servicePrice)
      return res.status(400).json({ message: 'Amount paid cannot be greater than service price.' });

    const record = new ServiceRecord({
      car,
      service,
      serviceDate,
      amountPaid: parsedAmount,
      paymentDate: parsedAmount > 0 ? paymentDate || new Date() : undefined,
      paymentStatus: getPaymentStatus(parsedAmount, existingService.servicePrice)
    });
    await record.save();
    const populatedRecord = await record.populate(['car', 'service']);
    res.status(201).json({ message: 'Service record created.', record: populatedRecord });
  } catch (err) {
    if (isInvalidIdError(err)) return res.status(400).json({ message: 'Invalid car, service or record ID.' });
    res.status(500).json({ message: 'Server error.', error: err.message });
  }
});

// GET /api/service-records
router.get('/', requireAuth, async (req, res) => {
  try {
    const records = await ServiceRecord.find()
      .populate('car')
      .populate('service')
      .sort({ createdAt: -1 });
    res.json(records);
  } catch (err) {
    res.status(500).json({ message: 'Server error.', error: err.message });
  }
});

// GET /api/service-records/:id
router.get('/:id', requireAuth, async (req, res) => {
  try {
    const record = await ServiceRecord.findById(req.params.id)
      .populate('car')
      .populate('service');
    if (!record) return res.status(404).json({ message: 'Record not found.' });
    res.json(record);
  } catch (err) {
    res.status(500).json({ message: 'Server error.', error: err.message });
  }
});

// PUT /api/service-records/:id - Update
router.put('/:id', requireAuth, async (req, res) => {
  try {
    const { car, service, serviceDate, amountPaid, paymentDate } = req.body;
    if (!car || !service || !serviceDate || amountPaid === undefined)
      return res.status(400).json({ message: 'car, service, serviceDate and amountPaid are required.' });

    const parsedAmount = Number(amountPaid);
    if (Number.isNaN(parsedAmount) || parsedAmount < 0)
      return res.status(400).json({ message: 'Amount paid must be a positive number.' });

    const [existingCar, existingService] = await Promise.all([
      Car.findById(car),
      Service.findById(service)
    ]);
    if (!existingCar) return res.status(404).json({ message: 'Selected car was not found.' });
    if (!existingService) return res.status(404).json({ message: 'Selected service was not found.' });
    if (parsedAmount > existingService.servicePrice)
      return res.status(400).json({ message: 'Amount paid cannot be greater than service price.' });

    const record = await ServiceRecord.findByIdAndUpdate(
      req.params.id,
      {
        car,
        service,
        serviceDate,
        amountPaid: parsedAmount,
        paymentDate: parsedAmount > 0 ? paymentDate || new Date() : undefined,
        paymentStatus: getPaymentStatus(parsedAmount, existingService.servicePrice)
      },
      { new: true, runValidators: true }
    ).populate('car').populate('service');
    if (!record) return res.status(404).json({ message: 'Record not found.' });
    res.json({ message: 'Service record updated.', record });
  } catch (err) {
    if (isInvalidIdError(err)) return res.status(400).json({ message: 'Invalid car, service or record ID.' });
    res.status(500).json({ message: 'Server error.', error: err.message });
  }
});

// DELETE /api/service-records/:id - Delete
router.delete('/:id', requireAuth, async (req, res) => {
  try {
    const record = await ServiceRecord.findByIdAndDelete(req.params.id);
    if (!record) return res.status(404).json({ message: 'Record not found.' });
    await Payment.deleteMany({ serviceRecord: record._id });
    res.json({ message: 'Service record deleted.' });
  } catch (err) {
    if (isInvalidIdError(err)) return res.status(400).json({ message: 'Invalid service record ID.' });
    res.status(500).json({ message: 'Server error.', error: err.message });
  }
});

module.exports = router;
