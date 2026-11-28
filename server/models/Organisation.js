const mongoose = require('mongoose');

const organisationSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    type: {
      type: String,
      required: true,
      enum: ['hostel', 'college', 'hospital', 'apartment', 'office'],
    },
    floors: { type: Number, required: true, min: 1, max: 12 },
    rooms: { type: Number, required: true, min: 1, max: 20 },
    // room number -> 'vacant' | 'maint'. Rooms not listed are occupied.
    occ: { type: Map, of: String, default: {} },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Organisation', organisationSchema);