import { v4 as uuidv4 } from "uuid";
import { Flight, FlightSearchParams } from "../types";

// Simulates latency of real GDS API calls (Amadeus/Sabre typically 800-1500ms)
const simulateGDSLatency = () =>
  new Promise((resolve) =>
    setTimeout(resolve, 800 + Math.random() * 700)
  );

const AIRLINES = [
  { code: "EK", name: "Emirates" },
  { code: "FZ", name: "flydubai" },
  { code: "EY", name: "Etihad Airways" },
  { code: "G9", name: "Air Arabia" },
];

const generateFlight = (
  params: FlightSearchParams,
  airline: { code: string; name: string }
): Flight => {
  const departureHour = 6 + Math.floor(Math.random() * 16);
  const durationHours = 2 + Math.floor(Math.random() * 10);
  const departureTime = `${params.departureDate}T${String(departureHour).padStart(2, "0")}:00:00`;
  const arrivalDate = new Date(
    new Date(departureTime).getTime() + durationHours * 3600000
  );

  return {
    id: uuidv4(),
    airline: airline.name,
    flightNumber: `${airline.code}${100 + Math.floor(Math.random() * 900)}`,
    origin: params.origin,
    destination: params.destination,
    departureTime,
    arrivalTime: arrivalDate.toISOString(),
    duration: `${durationHours}h 00m`,
    price: parseFloat((150 + Math.random() * 1500).toFixed(2)),
    currency: "USD",
    cabinClass: params.cabinClass,
    seatsAvailable: Math.floor(Math.random() * 50) + 1,
    stops: Math.random() > 0.7 ? 1 : 0,
  };
};

export class GDSService {
  // This is what makes caching so valuable — raw GDS calls are slow
  async searchFlights(params: FlightSearchParams): Promise<Flight[]> {
    await simulateGDSLatency(); // Simulates real GDS network round-trip

    return AIRLINES.map((airline) => generateFlight(params, airline));
  }
}

export const gdsService = new GDSService();
