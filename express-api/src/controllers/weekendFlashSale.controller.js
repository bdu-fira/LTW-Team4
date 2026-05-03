const db = require("../config/db");

function toMysqlDateTime(isoOrNull) {
  if (!isoOrNull) return null;
  const d = new Date(isoOrNull);
  if (isNaN(d.getTime())) return null;
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

function parseProductIds(raw) {
  if (!raw) return [];
  if (Array.isArray(raw)) return raw.map(Number).filter((n) => Number.isFinite(n));
  try {
    const parsed = typeof raw === "string" ? JSON.parse(raw) : raw;
    if (Array.isArray(parsed)) return parsed.map(Number).filter((n) => Number.isFinite(n));
    return [];
  } catch {
    return [];
  }
}

function normalizeConfigRow(row) {
  const enabled = !!(row?.enabled ?? 1);
  const ends_at = row?.ends_at ? new Date(row.ends_at).toISOString() : null;
  const product_ids = parseProductIds(row?.product_ids);
  return { enabled, ends_at, product_ids };
}

// Public: GET /api/flash-sale/weekend
exports.getWeekend = (req, res) => {
  db.query("SELECT enabled, ends_at, product_ids FROM weekend_flash_sale WHERE id = 1 LIMIT 1", (err, rows) => {
    if (err) return res.status(500).json({ message: err.message });
    if (!rows?.length) return res.json({ enabled: true, ends_at: null, product_ids: [] });
    return res.json(normalizeConfigRow(rows[0]));
  });
};

// Admin: GET /api/admin/flash-sale/weekend
exports.getWeekendAdmin = (req, res) => {
  db.query("SELECT enabled, ends_at, product_ids FROM weekend_flash_sale WHERE id = 1 LIMIT 1", (err, rows) => {
    if (err) return res.status(500).json({ message: err.message });
    if (!rows?.length) return res.json({ enabled: true, ends_at: null, product_ids: [] });
    return res.json(normalizeConfigRow(rows[0]));
  });
};

// Admin: PUT /api/admin/flash-sale/weekend
exports.saveWeekendAdmin = (req, res) => {
  const body = req.body || {};
  const enabled = body.enabled === false ? 0 : 1;
  const endsAt = toMysqlDateTime(body.ends_at || null);
  const productIds = parseProductIds(body.product_ids);

  // Flash sale UI dùng tối đa 5 (đúng theo UI trang chủ)
  const capped = productIds.slice(0, 5);
  const productIdsJson = JSON.stringify(capped);

  db.query(
    // MySQL JSON column accepts valid JSON string directly.
    // CAST(? AS JSON) can fail on some setups; keep it simple & compatible.
    "INSERT INTO weekend_flash_sale (id, enabled, ends_at, product_ids) VALUES (1, ?, ?, ?) ON DUPLICATE KEY UPDATE enabled=VALUES(enabled), ends_at=VALUES(ends_at), product_ids=VALUES(product_ids)",
    [enabled, endsAt, productIdsJson],
    (err) => {
      if (err) return res.status(500).json({ message: err.message });
      res.json({ enabled: !!enabled, ends_at: endsAt ? new Date(endsAt).toISOString() : null, product_ids: capped });
    }
  );
};

