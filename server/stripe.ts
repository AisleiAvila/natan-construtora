import Stripe from "stripe";
import { TRPCError } from "@trpc/server";
import { getServiceRequestById, updateServiceRequest } from "./db";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || "", {
  apiVersion: "2026-01-28.clover",
});

export async function createCheckoutSession({
  serviceRequestId,
  amount,
  currency = "EUR",
  successUrl,
  cancelUrl,
  clientEmail,
  clientName,
}: {
  serviceRequestId: number;
  amount: number;
  currency?: string;
  successUrl: string;
  cancelUrl: string;
  clientEmail: string;
  clientName: string;
}) {
  try {
    const request = await getServiceRequestById(serviceRequestId);
    if (!request) {
      throw new TRPCError({
        code: "NOT_FOUND",
        message: "Solicitação de serviço não encontrada",
      });
    }

    // Create checkout session
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ["card"],
      line_items: [
        {
          price_data: {
            currency: currency.toLowerCase(),
            product_data: {
              name: "Depósito para Serviço",
              description: `Depósito para solicitação de serviço #${serviceRequestId}`,
            },
            unit_amount: Math.round(amount * 100), // Convert to cents
          },
          quantity: 1,
        },
      ],
      mode: "payment",
      customer_email: clientEmail,
      client_reference_id: serviceRequestId.toString(),
      metadata: {
        service_request_id: serviceRequestId.toString(),
        client_name: clientName,
        client_email: clientEmail,
      },
      success_url: successUrl,
      cancel_url: cancelUrl,
      allow_promotion_codes: true,
    });

    // Update service request with payment intent ID
    if (session.payment_intent) {
      await updateServiceRequest(serviceRequestId, {
        paymentIntentId: session.payment_intent.toString(),
        paymentStatus: "pending",
      });
    }

    return session;
  } catch (error) {
    console.error("[Stripe] Error creating checkout session:", error);
    throw error;
  }
}

export async function handlePaymentIntentSucceeded(paymentIntentId: string) {
  try {
    const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);

    if (paymentIntent.metadata?.service_request_id) {
      const requestId = parseInt(paymentIntent.metadata.service_request_id);
      await updateServiceRequest(requestId, {
        paymentStatus: "completed",
      });
    }

    return paymentIntent;
  } catch (error) {
    console.error("[Stripe] Error handling payment intent:", error);
    throw error;
  }
}

export async function handlePaymentIntentFailed(paymentIntentId: string) {
  try {
    const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);

    if (paymentIntent.metadata?.service_request_id) {
      const requestId = parseInt(paymentIntent.metadata.service_request_id);
      await updateServiceRequest(requestId, {
        paymentStatus: "failed",
      });
    }

    return paymentIntent;
  } catch (error) {
    console.error("[Stripe] Error handling failed payment:", error);
    throw error;
  }
}

export { stripe };
