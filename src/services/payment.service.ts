import {
  createStripeCheckoutSession,
  getStripeCheckoutSession,
} from "../libs/stripe";
import { createPaymentLinkparams } from "../types/create-payment-link-params";

export const createPaymentLink = async ({
  cart,
  shippingCost,
  orderId,
}: createPaymentLinkparams) => {
  try {
    const session = await createStripeCheckoutSession({
      cart,
      shippingCost,
      orderId,
    });
    if (!session.url) return null;
    return session.url;
  } catch {
    return null;
  }
};

export const getOrderIdfromSession = async (sessionId: string) => {
  try {
    const session = await getStripeCheckoutSession(sessionId);
    const orderId = session.metadata?.orderId;

    if (!orderId) return null;
    return parseInt(orderId);
  } catch {
    return null;
  }
};
