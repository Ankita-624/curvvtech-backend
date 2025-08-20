import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import {
  registerDevice, listDevices, patchDevice, deleteDevice, heartbeat
} from '../controllers/device.controller.js';
import {
  createLog, listLogs, usage
} from '../controllers/logs.controller.js';

const r = Router();
r.use(requireAuth());

// Device management
r.post('/', registerDevice);
r.get('/', listDevices);
r.patch('/:id', patchDevice);
r.delete('/:id', deleteDevice);

// Heartbeat
r.post('/:id/heartbeat', heartbeat);

// Logging & Analytics
r.post('/:id/logs', createLog);
r.get('/:id/logs', listLogs);
r.get('/:id/usage', usage);

export default r;
