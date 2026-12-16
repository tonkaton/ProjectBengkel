const sequelize = require('../config/database');
const Transaction = require('../models/Transaction');
const User = require('../models/User');
const Service = require('../models/Service');
const LoyaltyPoint = require('../models/LoyaltyPoint');
const Proposal = require('../models/Proposal');
const generateQueueNumber = require('../utils/queueGenerator');

/**
 * Tambah/kurangi poin pelanggan di dalam transaction yang sedang berjalan.
 * Dipakai bersama oleh updateStatus dan deleteTransaction supaya aturan
 * poinnya cuma ada di satu tempat. Poin tidak pernah dibiarkan minus.
 */
const adjustPoints = async (userId, delta, tx) => {
  if (!userId || !delta) return;
  const [lp] = await LoyaltyPoint.findOrCreate({
    where: { UserId: userId },
    defaults: { points: 0 },
    transaction: tx,
    lock: tx.LOCK.UPDATE,
  });
  lp.points = Math.max(0, lp.points + delta);
  await lp.save({ transaction: tx });
};

exports.getAll = async (req, res) => {
  try {
    const data = await Transaction.findAll({
      include: [
        { 
          model: User, 
          as: 'customer', 
          attributes: ['name', 'email'], 
          required: false 
        },
        { 
          model: Service, 
          as: 'service', 
          attributes: ['name', 'price', 'points'], 
          required: false 
        },
        {
          model: Proposal,
          as: 'proposal',
          attributes: ['title', 'status', 'grand_total'],
          required: false
        }
      ],
      order: [['createdAt', 'DESC']]
    });
    res.json({ data });
  } catch (e) {
    console.error('Transaction getAll error:', e);
    res.status(500).json({ message: 'Gagal mengambil data transaksi' });
  }
};

exports.getMyTransactions = async (req, res) => {
  try {
    const data = await Transaction.findAll({
      where: { UserId: req.user.id },
      include: [
        { 
          model: Service, 
          as: 'service', 
          attributes: ['name'], 
          required: false 
        },
        {
          model: Proposal,
          as: 'proposal',
          attributes: ['title', 'status', 'grand_total'],
          required: false
        }
      ],
      order: [['createdAt', 'DESC']]
    });
    res.json({ data });
  } catch (e) {
    console.error('getMyTransactions error:', e);
    res.status(500).json({ message: 'Gagal mengambil riwayat transaksi Anda' });
  }
};

exports.create = async (req, res) => {
  try {
    const { UserId, ServiceId, amount, points_earned, status, note } = req.body;

    if (!UserId || !ServiceId) {
      return res.status(400).json({ message: 'UserId dan ServiceId wajib diisi' });
    }

    // Fetch service to get default amount and points
    const service = await Service.findByPk(ServiceId);
    if (!service) {
      return res.status(404).json({ message: 'Layanan tidak ditemukan' });
    }

    // Nilai dari form tidak dipercaya mentah: amount dan poin negatif akan
    // merusak saldo poin pelanggan dan laporan transaksi.
    const finalAmount = amount === undefined || amount === null ? service.price : Number(amount);
    const finalPoints = points_earned === undefined || points_earned === null
      ? service.points
      : Number(points_earned);
    if (!Number.isFinite(finalAmount) || finalAmount < 0) {
      return res.status(400).json({ message: 'Nominal transaksi tidak valid' });
    }
    if (!Number.isFinite(finalPoints) || finalPoints < 0) {
      return res.status(400).json({ message: 'Poin transaksi tidak valid' });
    }

    // 👇 2. Generate Nomor Antrian Baru
    const newQueueNumber = await generateQueueNumber();

    const t = await Transaction.create({
      UserId,
      ServiceId,
      amount: finalAmount,
      points_earned: finalPoints,
      status: status || 'Menunggu', 
      note,
      queue_number: newQueueNumber // 👇 3. Simpan ke Database
    });

    res.status(201).json({ data: t });
  } catch (e) {
    console.error('Create transaction error:', e);
    res.status(400).json({ message: 'Gagal membuat transaksi' });
  }
};

exports.updateStatus = async (req, res) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Hanya admin yang dapat mengubah status transaksi' });
  }

  const { status } = req.body;
  if (!['Menunggu', 'Proses', 'Selesai'].includes(status)) {
    return res.status(400).json({ message: 'Status tidak valid (Menunggu/Proses/Selesai)' });
  }

  // Dibungkus transaction + row lock: tanpa itu dua permintaan "Selesai" yang
  // datang bersamaan sama-sama lolos pemeriksaan status dan poinnya masuk dua
  // kali. Pola yang sama sudah dipakai di penukaran reward.
  const tx = await sequelize.transaction();
  try {
    const t = await Transaction.findByPk(req.params.id, {
      transaction: tx,
      lock: tx.LOCK.UPDATE,
    });

    if (!t) {
      await tx.rollback();
      return res.status(404).json({ message: 'Transaksi tidak ditemukan' });
    }

    // Poin dibuat simetris terhadap status. Sebelumnya poin hanya pernah
    // ditambah, tidak pernah dikembalikan, sehingga bolak-balik
    // Selesai -> Proses -> Selesai menaikkan poin terus dari satu transaksi.
    const wasDone = t.status === 'Selesai';
    const isDone = status === 'Selesai';
    if (wasDone !== isDone) {
      await adjustPoints(t.UserId, isDone ? t.points_earned : -t.points_earned, tx);
    }

    t.status = status;
    await t.save({ transaction: tx });
    await tx.commit();

    res.json({
      message: 'Status transaksi berhasil diperbarui',
      data: t
    });
  } catch (e) {
    await tx.rollback();
    console.error('Update status error:', e);
    res.status(400).json({ message: 'Gagal memperbarui status' });
  }
};

exports.deleteTransaction = async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Hanya admin yang dapat menghapus transaksi' });
    }

    const tx = await sequelize.transaction();
    try {
      const transaction = await Transaction.findByPk(req.params.id, {
        transaction: tx,
        lock: tx.LOCK.UPDATE,
      });

      if (!transaction) {
        await tx.rollback();
        return res.status(404).json({ message: 'Transaksi tidak ditemukan' });
      }

      // Transaksi yang sudah Selesai berarti poinnya sudah masuk ke pelanggan.
      // Kalau barisnya dihapus tanpa menariknya kembali, poin itu jadi yatim:
      // ada di saldo pelanggan tapi tidak ada riwayat yang menjelaskannya.
      if (transaction.status === 'Selesai') {
        await adjustPoints(transaction.UserId, -transaction.points_earned, tx);
      }

      await transaction.destroy({ transaction: tx });
      await tx.commit();

      res.json({ message: 'Transaksi berhasil dihapus' });
    } catch (e) {
      await tx.rollback();
      throw e;
    }
  } catch (e) {
    console.error('Delete transaction error:', e);
    res.status(500).json({ message: 'Gagal menghapus transaksi' });
  }
};