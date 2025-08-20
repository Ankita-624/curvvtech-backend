import mongoose from 'mongoose';

const deviceSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    type: { type: String, enum: ['light', 'meter', 'sensor', 'camera', 'other'], default: 'other' },
    status: { type: String, enum: ['active', 'inactive'], default: 'inactive' },
    last_active_at: { type: Date, default: null },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    metadata: { type: Map, of: String }
  },
  { timestamps: true }
);

deviceSchema.index({ owner: 1, name: 1 }, { unique: true });

export default mongoose.model('Device', deviceSchema);
