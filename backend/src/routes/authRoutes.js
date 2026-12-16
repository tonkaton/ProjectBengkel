const r = require('express').Router();
const c = require('../controllers/authController');
const auth = require('../middleware/authMiddleware');
const admin = require('../middleware/adminMiddleware');
const rateLimit = require('../middleware/rateLimit');

// Tanpa batas, password bisa ditebak terus-menerus secepat jaringan.
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  skipSuccess: true,
  message: 'Terlalu banyak percobaan login. Coba lagi beberapa menit lagi.',
});

r.post('/register', rateLimit({ windowMs: 60 * 60 * 1000, max: 5 }), c.register);
r.post('/login', loginLimiter, c.login);
r.post('/logout', auth, c.logout);
r.get('/me', auth, c.getMe);
r.get('/users', auth, admin, c.getAllUsers); 
r.post('/users', auth, admin, c.createUser); 
r.delete('/users/:id', auth, admin, c.deleteUser);
r.put('/users/:id', auth, admin, c.updateUser);

module.exports = r;