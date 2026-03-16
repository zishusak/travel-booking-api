import { Request, Response } from "express";
import Stripe from "stripe";
import { ApiResponse } from "../types";
import { logger } from "../utils/logger";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || "sk_test_dummy", {
  apiVersion: "2023-08-16",
});

export const createPaymentIntent = async (req: Request, res: Response) => {
  const { amount, currency = "usd", bookingRef } = req.body;

  if (!amount || amount <= 0) {
    const response: ApiResponse<null> = {
      success: false,
      error: "Valid amount is required",
    };
    return res.status(400).json(response);
  }

  try {
    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(amount * 100), // Stripe uses cents
      currency,
      metadata: {
        bookingRef,
        userId: req.user?.userId || "guest",
      },
    });

    const response: ApiResponse<{ clientSecret: string; paymentIntentId: string }> = {
      success: true,
      data: {
        clientSecret: paymentIntent.client_secret!,
        paymentIntentId: paymentIntent.id,
      },
    };

    return res.json(response);
  } catch (err) {
    logger.error("Payment intent creation failed", { err });
    const response: ApiResponse<null> = {
      success: false,
      error: "Payment processing failed",
    };
    return res.status(500).json(response);
  }
};

// Stripe webhook — confirms payment and triggers booking confirmation
export const stripeWebhook = async (req: Request, res: Response) => {
  const sig = req.headers["stripe-signature"] as string;

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(
      req.body,
      sig,
      process.env.STRIPE_WEBHOOK_SECRET || ""
    );
  } catch {
    logger.error("Webhook signature verification failed");
    return res.status(400).send("Webhook signature mismatch");
  }

  switch (event.type) {
    case "payment_intent.succeeded":
      const pi = event.data.object as Stripe.PaymentIntent;
      logger.info("Payment succeeded", {
        id: pi.id,
        amount: pi.amount,
        bookingRef: pi.metadata.bookingRef,
      });
      // TODO: trigger booking confirmation email / update DB
      break;

    case "payment_intent.payment_failed":
      logger.warn("Payment failed", { id: (event.data.object as Stripe.PaymentIntent).id });
      break;
  }

  return res.json({ received: true });
};
