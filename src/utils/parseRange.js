// Accepts "30m", "24h", "7d". Defaults to 24h.
export function parseRangeToMs(rangeStr = '24h') {
  const m = /^\s*(\d+)\s*([smhd])\s*$/i.exec(rangeStr || '');
  if (!m) return 24 * 60 * 60 * 1000;
  const n = Number(m[1]);
  const unit = m[2].toLowerCase();
  const mult =
    unit === 's' ? 1000 :
    unit === 'm' ? 60 * 1000 :
    unit === 'h' ? 60 * 60 * 1000 :
    24 * 60 * 60 * 1000;
  return n * mult;
}
