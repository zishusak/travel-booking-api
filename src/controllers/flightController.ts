import { Request, Response } from "express";
import { withCache } from "../config/redis";
import { gdsService } from "../services/gdsService";
import { FlightSearchParams, ApiResponse, Flight } from "../types";
import { logger } from "../utils/logger";

const CACHE_TTL = parseInt(process.env.CACHE_TTL_FLIGHTS || "300");

export const searchFlights = async (req: Request, res: Response) => {
  const params: FlightSearchParams = {
    origin: (req.query.origin as string)?.toUpperCase(),
    destination: (req.query.destination as string)?.toUpperCase(),
    departureDate: req.query.departureDate as string,
    returnDate: req.query.returnDate as string | undefined,
    passengers: parseInt(req.query.passengers as string) || 1,
    cabinClass:
      (req.query.cabinClass as FlightSearchParams["cabinClass"]) || "economy",
  };

  if (!params.origin || !params.destination || !params.departureDate) {
    const response: ApiResponse<null> = {
      success: false,
      error: "origin, destination, and departureDate are required",
    };
    return res.status(400).json(response);
  }

  // Cache key captures every search dimension
  const cacheKey = `flights:${params.origin}:${params.destination}:${params.departureDate}:${params.cabinClass}:${params.passengers}`;

  try {
    const result = await withCache<Flight[]>(cacheKey, CACHE_TTL, () =>
      gdsService.searchFlights(params)
    );

    logger.info("Flight search", {
      ...params,
      fromCache: result.fromCache,
      responseTimeMs: result.responseTimeMs,
    });

    const response: ApiResponse<Flight[]> = {
      success: true,
      data: result.data,
      meta: {
        fromCache: result.fromCache,
        responseTimeMs: result.responseTimeMs,
        total: result.data.length,
      },
    };

    return res.json(response);
  } catch (err) {
    logger.error("Flight search failed", { err, params });
    const response: ApiResponse<null> = {
      success: false,
      error: "Failed to fetch flights. Please try again.",
    };
    return res.status(500).json(response);
  }
};
