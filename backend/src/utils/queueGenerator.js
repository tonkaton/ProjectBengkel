// utils/queueGenerator.js
const { Op } = require('sequelize');
const Transaction = require('../models/Transaction');

/**
 * Ubah tanggal jadi kode "YYYYMMDD".
 */
const dateCodeOf = (targetDate = new Date()) => {
  const d = targetDate instanceof Date ? targetDate : new Date(targetDate);
  if (isNaN(d.getTime())) throw new Error('Tanggal yang diberikan tidak valid');
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}${month}${day}`;
};

/**
 * Generate nomor antrian berdasarkan tanggal target. Format: "YYYYMMDD-001".
 *
 * Nomor berikutnya diambil dari urutan TERTINGGI yang sudah terpakai + 1,
 * bukan dari jumlah baris. Versi lama memakai COUNT+1 lalu memanggil dirinya
 * sendiri kalau bentrok; begitu ada transaksi yang dihapus, deretnya berlubang
 * dan COUNT+1 selalu menunjuk nomor yang sudah dipakai, sehingga pemanggilan
 * ulang itu berputar tanpa henti. MAX+1 tidak punya masalah itu dan tidak
 * perlu mengulang sama sekali.
 *
 * ponytail: dua permintaan yang benar-benar bersamaan masih bisa membaca MAX
 * yang sama. Penjaganya adalah unique index pada kolom queue_number (lihat
 * models/Transaction.js) — insert kedua ditolak database dan admin tinggal
 * mengulang. Kalau nanti bengkel ramai sampai itu mengganggu, ganti dengan
 * tabel counter per tanggal yang dikunci SELECT ... FOR UPDATE.
 *
 * @param {Date|string} [targetDate] - Tanggal yang diinginkan (default: hari ini)
 * @param {object} [options] - Opsi Sequelize, misal { transaction }
 * @returns {Promise<string>} Format: "YYYYMMDD-001"
 */
const generateQueueNumber = async (targetDate = new Date(), options = {}) => {
  const dateCode = dateCodeOf(targetDate);

  const last = await Transaction.findOne({
    where: { queue_number: { [Op.like]: `${dateCode}-%` } },
    order: [['queue_number', 'DESC']],
    attributes: ['queue_number'],
    raw: true,
    ...options,
  });

  return nextAfter(dateCode, last && last.queue_number);
};

/**
 * Bagian murni dari perhitungan, dipisah supaya bisa diperiksa tanpa database.
 * Panjang urutannya tetap ("-001"), jadi urutan teks sama dengan urutan angka.
 */
const nextAfter = (dateCode, lastQueueNumber) => {
  const lastSeq = lastQueueNumber ? parseInt(String(lastQueueNumber).split('-')[1], 10) : 0;
  const next = (Number.isNaN(lastSeq) ? 0 : lastSeq) + 1;
  return `${dateCode}-${String(next).padStart(3, '0')}`;
};

module.exports = generateQueueNumber;
module.exports.dateCodeOf = dateCodeOf;
module.exports.nextAfter = nextAfter;

// Pemeriksaan mandiri: jalankan "node src/utils/queueGenerator.js"
if (require.main === module) {
  const assert = require('assert');

  assert.strictEqual(nextAfter('20261216', null), '20261216-001', 'hari kosong mulai dari 001');
  assert.strictEqual(nextAfter('20261216', '20261216-001'), '20261216-002', 'urut setelah 001');
  assert.strictEqual(nextAfter('20261216', '20261216-009'), '20261216-010', 'lewat batas puluhan');
  assert.strictEqual(nextAfter('20261216', '20261216-099'), '20261216-100', 'lewat batas ratusan');

  // Inti perbaikannya. Dulu nomor dihitung dari JUMLAH baris, jadi kalau nomor
  // 002 dihapus, dua baris tersisa (001 dan 003) menghasilkan 003 lagi, bentrok,
  // lalu fungsi memanggil dirinya sendiri dan berputar tanpa henti.
  // Dengan MAX+1, deret berlubang tetap menghasilkan nomor baru.
  assert.strictEqual(nextAfter('20261216', '20261216-003'), '20261216-004', 'deret berlubang tetap maju');

  // Data lama yang bentuknya tidak terduga tidak boleh bikin NaN.
  assert.strictEqual(nextAfter('20261216', '20261216-abc'), '20261216-001', 'nomor rusak dianggap kosong');

  assert.throws(() => dateCodeOf('bukan tanggal'), /tidak valid/, 'tanggal ngawur ditolak');
  assert.strictEqual(dateCodeOf(new Date(2026, 0, 5)), '20260105', 'bulan dan hari dipadkan nol');

  console.log('queueGenerator: semua pemeriksaan lolos');
}
