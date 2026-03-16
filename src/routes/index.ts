import { Router } from "express";
import { searchFlights } from "../controllers/flightController";
import { login, me } from "../controllers/authController";
import { createPaymentIntent, stripeWebhook } from "../controllers/paymentController";
import { authenticate, authorize } from "../middleware/auth";

const router = Router();

// Auth
router.post("/auth/login", login);
router.get("/auth/me", authenticate, me);

// Flights — public search, protected booking
router.get("/flights/search", searchFlights);

// Payments
router.post("/payments/intent", authenticate, createPaymentIntent);
router.post(
  "/payments/webhook",
  // Raw body needed for Stripe signature verification
  (req, _res, next) => { next(); },
  stripeWebhook
);

// Admin-only example
router.get("/admin/stats", authenticate, authorize("admin"), (_req, res) => {
  res.json({ success: true, data: { totalBookings: 1234, revenue: 98765 } });
});

export default router;
