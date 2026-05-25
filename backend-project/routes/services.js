const express = require('express');
const router = express.Router();
const Service = require('../models/Service');
const { requireAuth } = require('../middleware/auth');

// POST /api/services — Insert only
router.post('/', requireAuth, async (req, res) => {
  try {
    const { serviceCode, serviceName, servicePrice, serviceDescription } = req.body;
    if (!serviceCode || !serviceName || servicePrice === undefined)
      return res.status(400).json({ message: 'serviceCode, serviceName and servicePrice are required.' });

    const existing = await Service.findOne({ serviceCode: serviceCode.toUpperCase() });
    if (existing)
      return res.status(409).json({ message: 'Service code already exists.' });

    const service = new Service({ serviceCode, serviceName, servicePrice, serviceDescription });
    await service.save();
    res.status(201).json({ message: 'Service added successfully.', service });
  } catch (err) {
    res.status(500).json({ message: 'Server error.', error: err.message });
  }
});

// GET /api/services
router.get('/', requireAuth, async (req, res) => {
  try {
    const services = await Service.find().sort({ createdAt: -1 });
    res.json(services);
  } catch (err) {
    res.status(500).json({ message: 'Server error.', error: err.message });
  }
});

// GET /api/services/:id
router.get('/:id', requireAuth, async (req, res) => {
  try {
    const service = await Service.findById(req.params.id);
    if (!service) return res.status(404).json({ message: 'Service not found.' });
    res.json(service);
  } catch (err) {
    res.status(500).json({ message: 'Server error.', error: err.message });
  }
});

module.exports = router;
