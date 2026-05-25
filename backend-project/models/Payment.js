const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema({
  serviceRecord: { type: mongoose.Schema.Types.ObjectId, ref: 'ServiceRecord', required: true },
  paymentDate: { type: Date, required: true },
  receivedBy: { type: String, required: true, trim: true }
}, { timestamps: true });

module.exports = mongoose.model('Payment', paymentSchema);
