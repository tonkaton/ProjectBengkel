/**
 * Pembatas laju permintaan sederhana, jendela tetap, disimpan di memori.
 *
 * Dipakai untuk menutup dua titik yang sebelumnya terbuka tanpa batas sama
 * sekali: percobaan login (tebak password sebanyak-banyaknya) dan pengiriman
 * booking oleh tamu (endpoint publik tanpa autentikasi).
 *
 * ponytail: memori proses, bukan Redis. Backend ini jalan satu instance
 * (ecosystem.config memakai instances: 1), pola yang sama sudah dipakai
 * tokenBlocklist. Kalau nanti diskalakan ke banyak instance, pindahkan
 * hitungannya ke Redis atau pasang pembatas di reverse proxy.
 */
const buckets = new Map(); // key -> { count, resetAt }

// Buang entri kedaluwarsa sesekali supaya Map tidak tumbuh terus.
const sweep = () => {
  const now = Date.now();
  for (const [key, b] of buckets) if (now > b.resetAt) buckets.delete(key);
};

/**
 * @param {object}  opts
 * @param {number}  opts.windowMs     Panjang jendela, default 15 menit
 * @param {number}  opts.max          Maksimal permintaan per jendela
 * @param {string}  opts.message      Pesan saat tembus batas
 * @param {boolean} opts.skipSuccess  Jangan hitung permintaan yang berhasil.
 *   Dipakai di login: pemilik, staf, dan mekanik satu bengkel biasanya berbagi
 *   satu IP publik, jadi kalau login yang berhasil ikut dihitung mereka bisa
 *   saling mengunci di jam sibuk. Yang perlu direm cuma percobaan yang gagal.
 */
module.exports = ({ windowMs = 15 * 60 * 1000, max = 10, message, skipSuccess = false } = {}) => {
  return (req, res, next) => {
    if (buckets.size > 5000) sweep();

    const key = `${req.ip}|${req.baseUrl}${req.path}`;
    const now = Date.now();
    let b = buckets.get(key);

    if (!b || now > b.resetAt) {
      b = { count: 0, resetAt: now + windowMs };
      buckets.set(key, b);
    }

    b.count += 1;

    if (b.count > max) {
      const retryAfter = Math.ceil((b.resetAt - now) / 1000);
      res.set('Retry-After', String(retryAfter));
      return res.status(429).json({
        message: message || `Terlalu banyak permintaan. Coba lagi dalam ${retryAfter} detik.`,
      });
    }

    if (skipSuccess) {
      res.on('finish', () => {
        if (res.statusCode < 400) b.count = Math.max(0, b.count - 1);
      });
    }

    next();
  };
};
