import { z } from 'zod';
import Device from '../models/Device.js';
import Log from '../models/Log.js';
import { parseRangeToMs } from '../utils/parseRange.js';

const logSchema = z.object({
  event: z.string().min(1),
  value: z.number()
});

export const createLog = async (req, res, next) => {
  try {
    const data = logSchema.parse(req.body);
    const dev = await Device.findOne({ _id: req.params.id, owner: req.user.sub });
    if (!dev) return res.status(404).json({ success: false, message: 'Device not found' });

    const doc = await Log.create({ device: dev._id, event: data.event, value: data.value });
    return res.status(201).json({ success: true, id: String(doc._id) });
  } catch (e) { next(e); }
};

export const listLogs = async (req, res, next) => {
  try {
    const limit = Math.max(1, Math.min(200, Number(req.query.limit) || 10));
    const dev = await Device.findOne({ _id: req.params.id, owner: req.user.sub });
    if (!dev) return res.status(404).json({ success: false, message: 'Device not found' });

    const rows = await Log.find({ device: dev._id }).sort({ timestamp: -1 }).limit(limit).lean();
    return res.json({
      success: true,
      logs: rows.map(l => ({
        id: String(l._id),
        event: l.event,
        value: l.value,
        timestamp: l.timestamp
      }))
    });
  } catch (e) { next(e); }
};

export const usage = async (req, res, next) => {
  try {
    const { range = '24h' } = req.query;
    const dev = await Device.findOne({ _id: req.params.id, owner: req.user.sub });
    if (!dev) return res.status(404).json({ success: false, message: 'Device not found' });

    const since = new Date(Date.now() - parseRangeToMs(range));
    const agg = await Log.aggregate([
      { $match: { device: dev._id, event: 'units_consumed', timestamp: { $gte: since } } },
      { $group: { _id: null, total: { $sum: '$value' } } }
    ]);
    const total = (agg[0] && agg[0].total) || 0;

    // Keep the spec’s sample key for simplicity
    return res.json({
      success: true,
      device_id: String(dev._id),
      total_units_last_24h: total,
      range
    });
  } catch (e) { next(e); }
};
