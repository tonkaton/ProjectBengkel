const express = require("express");
const cors = require("cors");
const app = express();

// Di balik reverse proxy (Nginx/Cloudflare), req.ip harus dibaca dari
// X-Forwarded-For. Tanpa ini semua pengunjung terlihat sebagai satu IP yang
// sama dan pembatas laju akan memblokir semua orang sekaligus.
// Set TRUST_PROXY=0 kalau backend diakses langsung tanpa proxy di depannya.
app.set("trust proxy", process.env.TRUST_PROXY === "0" ? false : 1);

// Header keamanan dasar. Ini yang biasanya dipasang lewat helmet; ditulis
// manual supaya tidak menambah dependensi untuk tujuh baris.
app.use((req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("Referrer-Policy", "no-referrer");
  res.setHeader("Cross-Origin-Resource-Policy", "same-site");
  // API ini hanya mengembalikan JSON, tidak pernah halaman, jadi semuanya
  // boleh ditolak.
  res.setHeader("Content-Security-Policy", "default-src 'none'; frame-ancestors 'none'");
  if (req.secure) {
    res.setHeader("Strict-Transport-Security", "max-age=15552000; includeSubDomains");
  }
  res.removeHeader("X-Powered-By");
  next();
});

const allowedOrigins = [
  "http://127.0.0.1",
  "http://127.0.0.1:5173",
  "http://127.0.0.1:5174",
  "http://localhost:5173",
  "http://localhost:5174",

  "https://botakengine.codiroom.tech",
  "https://botakdashboard.codiroom.tech",
];

app.use(
  cors({
    origin: allowedOrigins,
    credentials: true,
  })
);
app.use(express.json()); // Parse JSON body

// Routes
app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/services", require("./routes/serviceRoutes"));
app.use("/api/push", require("./routes/pushRoutes"));
app.use("/api/transactions", require("./routes/transactionRoutes"));
app.use("/api/maintenance", require("./routes/maintenanceRoutes"));
app.use("/api/vehicles", require("./routes/vehiclesRoutes"));
app.use("/api/rewards", require("./routes/rewardsRoutes"));
app.use("/api/proposals", require("./routes/proposalRoutes"));
app.use("/api/bookings", require("./routes/bookingRoutes"));

// Root route
app.get("/", (req, res) => res.json({ message: "API Bengkel Motor OK" }));

// Error handler global
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    message: "Something broke!",
  });
});

module.exports = app;
