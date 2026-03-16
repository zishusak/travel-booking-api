/**
 * Benchmark script — demonstrates Redis caching performance improvement
 * Run: npm run benchmark
 */
import "dotenv/config";
import { connectRedis, withCache } from "../config/redis";
import { gdsService } from "../services/gdsService";

const SEARCH_PARAMS = {
  origin: "DXB",
  destination: "LHR",
  departureDate: "2024-12-01",
  passengers: 1,
  cabinClass: "economy" as const,
};

const CACHE_KEY = "benchmark:DXB:LHR:2024-12-01:economy:1";
const CACHE_TTL = 300;
const RUNS = 5;

async function runBenchmark() {
  await connectRedis();
  console.log("\n=== Redis Caching Benchmark ===\n");

  // Without cache
  console.log("📡 WITHOUT CACHE (direct GDS calls):");
  const noCacheTimes: number[] = [];
  for (let i = 0; i < RUNS; i++) {
    const start = Date.now();
    await gdsService.searchFlights(SEARCH_PARAMS);
    const ms = Date.now() - start;
    noCacheTimes.push(ms);
    console.log(`  Run ${i + 1}: ${ms}ms`);
  }
  const avgNoCache = noCacheTimes.reduce((a, b) => a + b) / RUNS;

  // With cache
  console.log("\n⚡ WITH CACHE (Redis):");
  const cacheTimes: number[] = [];
  for (let i = 0; i < RUNS; i++) {
    const start = Date.now();
    await withCache(CACHE_KEY, CACHE_TTL, () =>
      gdsService.searchFlights(SEARCH_PARAMS)
    );
    const ms = Date.now() - start;
    cacheTimes.push(ms);
    const label = i === 0 ? "(cache MISS — first call)" : "(cache HIT)";
    console.log(`  Run ${i + 1}: ${ms}ms ${label}`);
  }
  const avgCache = cacheTimes.slice(1).reduce((a, b) => a + b) / (RUNS - 1);

  const improvement = (((avgNoCache - avgCache) / avgNoCache) * 100).toFixed(1);

  console.log("\n=== RESULTS ===");
  console.log(`Avg without cache : ${avgNoCache.toFixed(0)}ms`);
  console.log(`Avg with cache    : ${avgCache.toFixed(0)}ms`);
  console.log(`Improvement       : ${improvement}% faster ✅`);
  console.log("================================\n");

  process.exit(0);
}

runBenchmark().catch(console.error);
