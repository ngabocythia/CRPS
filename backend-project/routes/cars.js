const express = require('express');
const router = express.Router();
const Car = require('../models/Car');
const { requireAuth } = require('../middleware/auth');

// POST /api/cars — Insert only
router.post('/', requireAuth, async (req, res) => {
  try {
    const { plateNumber, type, model, manufacturingYear, driverPhone, mechanicName } = req.body;
    if (!plateNumber || !type || !model || !manufacturingYear || !driverPhone || !mechanicName)
      return res.status(400).json({ message: 'All fields are required.' });

    const existing = await Car.findOne({ plateNumber: plateNumber.toUpperCase() });
    if (existing)
      return res.status(409).json({ message: 'Car with this plate number already exists.' });

    const car = new Car({ plateNumber, type, model, manufacturingYear, driverPhone, mechanicName });
    await car.save();
    res.status(201).json({ message: 'Car added successfully.', car });
  } catch (err) {
    res.status(500).json({ message: 'Server error.', error: err.message });
  }
});

// GET /api/cars — Retrieve all
router.get('/', requireAuth, async (req, res) => {
  try {
    const cars = await Car.find().sort({ createdAt: -1 });
    res.json(cars);
  } catch (err) {
    res.status(500).json({ message: 'Server error.', error: err.message });
  }
});

// GET /api/cars/:id
router.get('/:id', requireAuth, async (req, res) => {
  try {
    const car = await Car.findById(req.params.id);
    if (!car) return res.status(404).json({ message: 'Car not found.' });
    res.json(car);
  } catch (err) {
    res.status(500).json({ message: 'Server error.', error: err.message });
  }
});

module.exports = router;
