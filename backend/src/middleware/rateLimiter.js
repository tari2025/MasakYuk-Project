import rateLimit from "express-rate-limit";

export const aiRateLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 menit
  limit: 10, // Maksimal 10 request per menit per IP
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    res.status(429).json({
      success: false,
      message:
        "Terlalu banyak permintaan ke MasakYuk AI. Silakan tunggu 1 menit lalu coba lagi.",
      fallbackAvailable: true,
    });
  },
});
