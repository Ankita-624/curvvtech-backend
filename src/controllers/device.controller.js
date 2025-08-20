import { z } from 'zod';
import Device from '../models/Device.js';

const createSchema = z.object({
  name: z.string().min(2),
  type: z.enum(['light', 'meter', 'sensor', 'camera', 'other']).default('other'),
  status: z.enum(['active', 'inactive']).default('inactive')
});

export const registerDevice = async (req, res, next) => {
  try {
    const body = createSchema.parse(req.body);
    const device = await Device.create({ ...body, owner: req.user.sub });
    return res.status(201).json({
      success: true,
      device: {
        id: String(device._id),
        name: device.name,
        type: device.type,
        status: device.status,
        last_active_at: device.last_active_at,
        owner_id: String(device.owner)
      }
    });
  } catch (e) { next(e); }
};

export const listDevices = async (req, res, next) => {
  try {
    const q = { owner: req.user.sub };
    if (req.query.type) q.type = req.query.type;
    if (req.query.status) q.status = req.query.status;
    const devices = await Device.find(q).sort({ createdAt: -1 }).lean();

    return res.json({
      success: true,
      devices: devices.map(d => ({
        id: String(d._id),
        name: d.name,
        type: d.type,
        status: d.status,
        last_active_at: d.last_active_at,
        owner_id: String(d.owner)
      }))
    });
  } catch (e) { next(e); }
};

const patchSchema = z.object({
  name: z.string().min(2).optional(),
  type: z.enum(['light', 'meter', 'sensor', 'camera', 'other']).optional(),
  status: z.enum(['active', 'inactive']).optional()
});

export const patchDevice = async (req, res, next) => {
  try {
    const data = patchSchema.parse(req.body);
    const device = await Device.findOneAndUpdate(
      { _id: req.params.id, owner: req.user.sub },
      data,
      { new: true }
    );
    if (!device) return res.status(404).json({ success: false, message: 'Not found' });
    return res.json({
      success: true,
      device: {
        id: String(device._id),
        name: device.name,
        type: device.type,
        status: device.status,
        last_active_at: device.last_active_at,
        owner_id: String(device.owner)
      }
    });
  } catch (e) { next(e); }
};

export const deleteDevice = async (req, res, next) => {
  try {
    const device = await Device.findOneAndDelete({ _id: req.params.id, owner: req.user.sub });
    if (!device) return res.status(404).json({ success: false, message: 'Not found' });
    return res.json({ success: true });
  } catch (e) { next(e); }
};

export const heartbeat = async (req, res, next) => {
  try {
    const status = req.body?.status;
    if (status && !['active', 'inactive'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status' });
    }
    const now = new Date();
    const device = await Device.findOneAndUpdate(
      { _id: req.params.id, owner: req.user.sub },
      { last_active_at: now, ...(status ? { status } : {}) },
      { new: true }
    );
    if (!device) return res.status(404).json({ success: false, message: 'Not found' });
    return res.json({
      success: true,
      message: 'Device heartbeat recorded',
      last_active_at: device.last_active_at
    });
  } catch (e) { next(e); }
};
