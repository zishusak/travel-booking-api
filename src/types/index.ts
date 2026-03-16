export interface FlightSearchParams {
  origin: string;
  destination: string;
  departureDate: string;
  returnDate?: string;
  passengers: number;
  cabinClass: "economy" | "business" | "first";
}

export interface Flight {
  id: string;
  airline: string;
  flightNumber: string;
  origin: string;
  destination: string;
  departureTime: string;
  arrivalTime: string;
  duration: string;
  price: number;
  currency: string;
  cabinClass: string;
  seatsAvailable: number;
  stops: number;
}

export interface BookingPayload {
  flightId: string;
  passengers: PassengerDetail[];
  paymentMethodId: string;
  currency: string;
}

export interface PassengerDetail {
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  passportNumber: string;
  nationality: string;
}

export interface JwtPayload {
  userId: string;
  email: string;
  role: "admin" | "agent" | "customer";
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  meta?: {
    fromCache?: boolean;
    responseTimeMs?: number;
    total?: number;
  };
}
