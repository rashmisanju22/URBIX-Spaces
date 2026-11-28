const mongoose = require('mongoose');

// Keeps the last used report number so ids go UX-1001, UX-1002, ...
const counterSchema = new mongoose.Schema({
  _id: String,
  seq: { type: Number, default: 1000 },
});

module.exports = mongoose.model('Counter', counterSchema);