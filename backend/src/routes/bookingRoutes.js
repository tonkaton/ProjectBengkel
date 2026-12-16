const express = require('express');
const router = express.Router();
const bookingController = require('../controllers/bookingController');
const auth = require('../middleware/authMiddleware'); //
const admin = require('../middleware/adminMiddleware'); //
const rateLimit = require('../middleware/rateLimit');

// Endpoint publik tanpa login (memang untuk tamu), jadi perlu rem sendiri
// supaya tabel bookings tidak bisa dibanjiri siapa saja.
router.post('/', rateLimit({ windowMs: 60 * 60 * 1000, max: 5 }), bookingController.create);
router.get('/', auth, admin, bookingController.getAll);
router.post('/:id/process', auth, admin, bookingController.processBooking);

module.exports = router;