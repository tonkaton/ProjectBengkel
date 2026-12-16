const sequelize = require('../config/database');
const Booking = require('../models/Booking');
const User = require('../models/User');
const Vehicle = require('../models/Vehicle');
const Transaction = require('../models/Transaction');
const Service = require('../models/Service');
const generateQueueNumber = require('../utils/queueGenerator');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');

// 1. TAMU: Kirim Data Booking (Public)
exports.create = async (req, res) => {
  try {
    const { name, phone, motor_type, service_type, booking_date, complaint } = req.body;

    if (!name || !phone || !motor_type || !booking_date) {
      return res.status(400).json({ message: 'Data tidak lengkap' });
    }

    // Tanggal dan nomor HP sebelumnya diterima apa adanya. Nomor HP ikut
    // membentuk email akun tamu ("nomor@guest.local"), jadi isian sembarangan
    // menghasilkan akun yang tidak bisa dipakai.
    const tanggal = new Date(booking_date);
    if (isNaN(tanggal.getTime())) {
      return res.status(400).json({ message: 'Tanggal booking tidak valid' });
    }
    const hariIni = new Date();
    hariIni.setHours(0, 0, 0, 0);
    if (tanggal < hariIni) {
      return res.status(400).json({ message: 'Tanggal booking tidak boleh di masa lalu' });
    }
    if (!/^[0-9+][0-9\s-]{7,19}$/.test(String(phone).trim())) {
      return res.status(400).json({ message: 'Nomor HP tidak valid' });
    }

    // A. Simpan Booking dulu
    const newBooking = await Booking.create({
      name,
      phone,
      motor_type,
      service_type,
      booking_date,
      complaint,
      status: 'Pending'
    });

    // B. 🔥 LOGIC HITUNG ANTRIAN (Khusus Tampilan Landing Page)
    // Hitung ada berapa booking pada tanggal tersebut
    const bookingCount = await Booking.count({
      where: { booking_date: booking_date }
    });

    // Format Tanggal: 2026-02-10 -> 20260210
    const dateCode = booking_date.split('-').join('');
    
    // Format Urutan: 5 -> 005
    const sequence = String(bookingCount).padStart(3, '0');
    
    // Gabungin: "20260210-005"
    const bookingQueue = `${dateCode}-${sequence}`;

    res.status(201).json({
      message: 'Booking berhasil dikirim! Admin akan segera memproses.',
      data: {
        ...newBooking.toJSON(),
        booking_queue: bookingQueue // 👇 Ini yang ditunggu Frontend
      }
    });
  } catch (error) {
    console.error('Booking Create Error:', error);
    res.status(500).json({ message: 'Gagal mengirim booking' });
  }
};

// 2. ADMIN: Lihat Semua Booking Masuk
exports.getAll = async (req, res) => {
  try {
    const bookings = await Booking.findAll({
      order: [['createdAt', 'DESC']]
    });
    res.json({ data: bookings });
  } catch (error) {
    console.error('Booking GetAll Error:', error);
    res.status(500).json({ message: 'Gagal mengambil data booking' });
  }
};

// 3. MAGIC: Proses Booking -> Jadi Member & Transaksi
exports.processBooking = async (req, res) => {
  const { id } = req.params;
  const { plate_number, service_id } = req.body;

  if (!plate_number) {
    return res.status(400).json({ message: 'Plat nomor wajib diisi saat proses!' });
  }

  // Seluruh langkah dibungkus satu database transaction. Sebelumnya akun,
  // kendaraan, dan transaksi dibuat terpisah: kalau gagal di tengah, akun dan
  // kendaraan sudah terlanjur ada sementara booking masih berstatus Pending,
  // dan admin tidak punya cara bersih untuk mengulang.
  const tx = await sequelize.transaction();
  try {
    // A. Ambil Data Booking (dikunci supaya tidak diproses dua kali bersamaan)
    const booking = await Booking.findByPk(id, { transaction: tx, lock: tx.LOCK.UPDATE });
    if (!booking) {
      await tx.rollback();
      return res.status(404).json({ message: 'Booking tidak ditemukan' });
    }
    if (booking.status === 'Processed') {
      await tx.rollback();
      return res.status(400).json({ message: 'Booking sudah diproses sebelumnya' });
    }

    // B. Cek / Buat User (Member)
    // Match strictly by the phone-derived email. Matching on `name` was unsafe:
    // a guest booking under someone else's name would attach that guest's
    // vehicle & transaction to an unrelated existing account.
    const dummyEmail = `${booking.phone}@guest.local`;

    let user = await User.findOne({
      where: { email: dummyEmail },
      transaction: tx,
    });

    let generatedPassword = null;
    if (!user) {
      // Random per-account password instead of a guessable static default
      // (predictable "email@guest.local" + fixed password = account takeover).
      generatedPassword = crypto.randomBytes(9).toString('base64url');
      const hashedPassword = await bcrypt.hash(generatedPassword, 10);
      user = await User.create({
        name: booking.name,
        email: dummyEmail,
        password: hashedPassword,
        role: 'user',
      }, { transaction: tx });
    }

    // C. Buat Kendaraan (Vehicle)
    // Dicari berdasarkan plat DAN pemiliknya. Dicari dari plat saja, motor
    // bekas yang berpindah tangan atau plat yang salah ketik membuat transaksi
    // ini menunjuk ke kendaraan milik pelanggan lain.
    let vehicle = await Vehicle.findOne({
      where: { plate: plate_number, UserId: user.id },
      transaction: tx,
    });
    if (!vehicle) {
      vehicle = await Vehicle.create({
        plate: plate_number,
        model: booking.motor_type,
        UserId: user.id,
        year: new Date().getFullYear(),
        brand: 'Unknown'
      }, { transaction: tx });
    }

    // D. Generate Antrian & Transaksi
    // Kirim tanggal booking tamu ke generator (biar akurat)
    const queueNumber = await generateQueueNumber(booking.booking_date, { transaction: tx });

    // Cek harga service & Poin
    let amount = 0;
    let points_earned = 0;

    if (service_id) {
      const service = await Service.findByPk(service_id, { transaction: tx });
      if (service) {
        amount = service.price;        // Ambil harga
        points_earned = service.points; // Ambil poin
      }
    }

    const transaction = await Transaction.create({
      UserId: user.id,
      VehicleId: vehicle.id,
      ServiceId: service_id || null,
      queue_number: queueNumber,
      status: 'Menunggu',
      note: `Booking Web: ${booking.service_type}. Keluhan: ${booking.complaint || '-'}`,
      amount: amount,
      points_earned: points_earned
    }, { transaction: tx });

    // E. Update Status Booking
    booking.status = 'Processed';
    await booking.save({ transaction: tx });

    await tx.commit();

    res.json({
      message: 'Berhasil! Tamu jadi Member & Transaksi dibuat.',
      data: {
        user: user.name,
        vehicle: vehicle.plate,
        queue: queueNumber,
        price: amount,
        points: points_earned,
        transactionId: transaction.id,
        // Only present when a new member account was just created — pass this
        // to the customer directly (e.g. verbally/SMS), it is never stored in plaintext.
        newAccountPassword: generatedPassword || undefined
      }
    });

  } catch (error) {
    if (!tx.finished) await tx.rollback();
    console.error('Process Booking Error:', error);
    if (error.name === 'SequelizeUniqueConstraintError') {
      return res.status(409).json({ message: 'Nomor antrian bentrok, silakan proses ulang' });
    }
    res.status(500).json({ message: 'Gagal memproses booking' });
  }
};