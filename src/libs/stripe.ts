import Stripe from "stripe";
import { getProduct } from "../services/products.service";
import { StripeCheckoutSessionParams } from "../types/stripe-checkout-session-params";
import { getStripeSecretKey } from "../utils/get-stripe-secret";
import { getFrontendUrl } from "../utils/get-frontend-url";

export const stripe = new Stripe(getStripeSecretKey());

export const createStripeCheckoutSession = async ({
  cart,
  shippingCost,
  orderId,
}: StripeCheckoutSessionParams) => {
  let stripeLineitem = [];
  for (let item of cart) {
    const product = await getProduct(item.productId);
    if (product) {
      stripeLineitem.push({
        price_data: {
          product_data: {
            name: product.label,
          },
          currency: "BRL",
          unit_amount: Math.round(product.price * 100),
        },
        quantity: item.quantity,
      });
    }
  }
  if (shippingCost > 0) {
    stripeLineitem.push({
      price_data: {
        product_data: {
          name: "Frete",
        },
        currency: "BRL",
        unit_amount: Math.round(shippingCost * 100),
      },
      quantity: 1,
    });
  }

  const session = await stripe.checkout.sessions.create({
    line_items: stripeLineitem,
    mode: "payment",
    metadata: { orderId: orderId.toString() },
    success_url: `${getFrontendUrl()}/cart/success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${getFrontendUrl()}/my-orders`,
  });

  return session;
};

export const getConstructEvent = (
  rawBody: string,
  sig: string,
  webhookKey: string
) => {
  try {
    return stripe.webhooks.constructEvent(rawBody, sig, webhookKey);
  } catch {
    return null;
  }
};

export const getStripeCheckoutSession = async (sessionId: string) => {
  return await stripe.checkout.sessions.retrieve(sessionId);
};
