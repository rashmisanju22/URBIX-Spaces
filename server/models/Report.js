const mongoose = require('mongoose');

const historySchema = new mongoose.Schema(
  {
    s: { type: Number, required: true }, // status number
    t: { type: Date, default: Date.now },
    note: { type: String, default: '' },
  },
  { _id: false }
);

const reportSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true }, // UX-1001
    org: { type: mongoose.Schema.Types.ObjectId, ref: 'Organisation', required: true },
    cat: { type: String, required: true },
    title: { type: String, required: true, trim: true },
    desc: { type: String, required: true, trim: true },
    floor: { type: Number, required: true },
    room: { type: String, default: '' },
    area: { type: String, default: '' },
    common: { type: Boolean, default: false },
    urgent: { type: Boolean, default: false },
    by: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    byName: { type: String, required: true },
    status: { type: Number, default: 0, min: 0, max: 4 }, // 0 Reported ... 4 Closed
    assignee: { type: String, default: '' },
    voters: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    hist: [historySchema],
  },
  { timestamps: true }
);

module.exports = mongoose.model('Report', reportSchema);