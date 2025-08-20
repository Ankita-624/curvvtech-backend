import Device from '../models/Device.js';

const INTERVAL_MS = 15 * 60 * 1000;  // run every 15 minutes
const STALE_MS = 24 * 60 * 60 * 1000; // 24h

async function runDeactivationSweep() {
  try {
    const threshold = new Date(Date.now() - STALE_MS);
    const res = await Device.updateMany(
      {
        status: 'active',
        $or: [{ last_active_at: { $lt: threshold } }, { last_active_at: null }]
      },
      { $set: { status: 'inactive' } }
    );
    if (res.modifiedCount) {
      console.log(`Auto-deactivated ${res.modifiedCount} stale device(s)`);
    }
  } catch (err) {
    console.error('Deactivation job error:', err.message);
  }
}

setInterval(runDeactivationSweep, INTERVAL_MS);
runDeactivationSweep();
