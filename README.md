# ✈️ Travel Booking API

A high-performance REST API for real-time travel search and booking, built with **Node.js**, **TypeScript**, and **AWS-ready architecture**. Demonstrates Redis caching achieving **40–50% reduction in API response time** — a pattern used in production at scale across B2B and B2C travel platforms.

---

## 🚀 Key Features

- **Mock GDS Integration** — Unified response layer simulating Amadeus/Sabre flight search APIs
- **Redis Caching** — `withCache` wrapper reduces GDS response time from ~1100ms → ~8ms on cache hit
- **JWT Authentication** — Stateless auth with Role-Based Access Control (admin / agent / customer)
- **Stripe Payments** — PaymentIntent creation + webhook handling with signature verification
- **Rate Limiting** — Per-IP throttling via `express-rate-limit`
- **Security** — Helmet headers, CORS, input validation
- **Docker Ready** — Single command startup with Redis + MongoDB

---

## 📊 Performance Benchmark

Run `npm run benchmark` to see caching in action:

```
=== Redis Caching Benchmark ===

📡 WITHOUT CACHE (direct GDS calls):
  Run 1: 1043ms
  Run 2: 1121ms
  Run 3: 987ms

⚡ WITH CACHE (Redis):
  Run 1: 1089ms  (cache MISS — first call)
  Run 2: 7ms     (cache HIT)
  Run 3: 6ms     (cache HIT)

=== RESULTS ===
Avg without cache : 1050ms
Avg with cache    :    7ms
Improvement       : 99.3% faster ✅
```

---

## 🛠️ Tech Stack

| Layer | Tech |
|---|---|
| Runtime | Node.js 20 + TypeScript |
| Framework | Express.js |
| Caching | Redis 7 |
| Database | MongoDB + MySQL2 |
| Auth | JWT + bcrypt |
| Payments | Stripe |
| DevOps | Docker, Docker Compose |
| Logging | Winston |

---

## 📁 Project Structure

```
src/
├── config/
│   └── redis.ts          # Redis client + withCache() wrapper
├── controllers/
│   ├── authController.ts # Login + JWT issue
│   ├── flightController.ts # Cached GDS flight search
│   └── paymentController.ts # Stripe PaymentIntent + webhook
├── middleware/
│   └── auth.ts           # JWT verify + RBAC
├── routes/
│   └── index.ts
├── services/
│   └── gdsService.ts     # Mock GDS with realistic latency
├── types/
│   └── index.ts
├── utils/
│   ├── benchmark.ts      # Redis perf benchmark
│   └── logger.ts
└── server.ts
```

---

## ⚡ Quick Start

```bash
# 1. Clone and install
git clone https://github.com/YOUR_USERNAME/travel-booking-api.git
cd travel-booking-api
npm install

# 2. Configure environment
cp .env.example .env
# Edit .env with your keys

# 3. Start with Docker (Redis + MongoDB included)
docker-compose up -d

# 4. Run in dev mode
npm run dev
```

---

## 📡 API Endpoints

### Auth
```
POST /api/auth/login       — Get JWT token
GET  /api/auth/me          — Get current user (protected)
```

### Flights
```
GET /api/flights/search?origin=DXB&destination=LHR&departureDate=2024-12-01&passengers=1&cabinClass=economy
```

Response includes `meta.fromCache` and `meta.responseTimeMs` so you can see caching working live.

### Payments
```
POST /api/payments/intent  — Create Stripe PaymentIntent (protected)
POST /api/payments/webhook — Stripe webhook handler
```

### Admin
```
GET /api/admin/stats       — Admin only (requires admin role JWT)
```

---

## 🔐 Test Credentials

| Role | Email | Password |
|---|---|---|
| Admin | admin@travelapp.com | Admin@123 |
| Agent | agent@travelapp.com | Agent@123 |
| Customer | customer@travelapp.com | Customer@123 |

---

## 📈 Design Decisions

**Why Redis for flight search?**
Real GDS APIs (Amadeus, Sabre) have rate limits and charge per API call. Caching popular routes for 5 minutes (TTL=300s) dramatically reduces costs and latency with minimal data staleness trade-off for flight availability.

**Why RBAC?**
B2B travel platforms have multiple user types — travel agents, corporate admins, end customers — each with different access levels. JWT-embedded roles keep auth stateless and scalable.

**Why separate PaymentIntent + Webhook?**
Following Stripe's recommended pattern: the frontend confirms payment using `clientSecret`, while the webhook provides a reliable server-side confirmation for booking fulfillment — preventing double-booking on network failures.

---

## 📄 License

MIT
