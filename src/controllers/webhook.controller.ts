import { RequestHandler } from "express";
import { getStripeWebhookSecret } from "../utils/get-stripe-webhook-secrets";
import { getConstructEvent } from "../libs/stripe";
import { updateOrderStatus } from "../services/order.service";

export const stripe: RequestHandler = async (req, res) => {
  const sig = req.headers["stripe-signature"] as string;
  const webhookKey = getStripeWebhookSecret();
  const rawBody = req.body;

  const event = await getConstructEvent(rawBody, sig, webhookKey);
  if (event) {
    const session = event.data.object as any;
    const orderId = parseInt(session.metadata?.orderId);

    switch (event.type) {
      case "checkout.session.completed":
      case "checkout.session.async_payment_succeeded":
        //Deu tudo certo
        await updateOrderStatus(orderId, "paid");
        break;
      case "checkout.session.expired":
      case "checkout.session.async_payment_failed":
        //Deu errado
        await updateOrderStatus(orderId, "cancelled");
        break;
    }
  }

  res.json({ error: null });
};
