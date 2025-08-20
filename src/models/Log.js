import mongoose from 'mongoose';

const logSchema = new mongoose.Schema(
  {
    device: { type: mongoose.Schema.Types.ObjectId, ref: 'Device', required: true },
    event: { type: String, required: true, trim: true },
    value: { type: Number, required: true },
    timestamp: { type: Date, default: Date.now }
  },
  { timestamps: true }
);

logSchema.index({ device: 1, timestamp: -1 });

export default mongoose.model('Log', logSchema);
