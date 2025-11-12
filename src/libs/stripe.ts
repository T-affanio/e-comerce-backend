// src/libs/stripe.ts
import Stripe from "stripe";
import { getProduct } from "../services/product";
import { CartItem } from "../types/cart-item";
import { getFrontendURL } from "../utils/get-frontend-url";

/**
 * Lazy init do Stripe: instância criada só quando realmente necessária.
 * Isso evita crash na importação quando STRIPE_SECRET_KEY não estiver configurada.
 */

let stripeInstance: Stripe | null = null;

/**
 * Retorna a instância do Stripe ou lança erro se a chave não existir.
 * Use quando você quer falhar rápido (ex: scripts que dependem estritamente do Stripe).
 */
export const getStripe = (): Stripe => {
  if (stripeInstance) return stripeInstance;

  const key = process.env.STRIPE_SECRET_KEY || process.env.STRIPE_API_KEY;
  if (!key) throw new Error("STRIPE_SECRET_KEY não definida! Configure a variável de ambiente.");

  stripeInstance = new Stripe(key, { apiVersion: "2025-07-30.basil" });
  return stripeInstance;
};

/**
 * Retorna a instância do Stripe ou null se a chave não existir.
 * Use quando você quer que o servidor suba mesmo sem Stripe e
 * trate rotas de pagamento de forma graciosa.
 */
export const getStripeNullable = (): Stripe | null => {
  if (stripeInstance) return stripeInstance;

  const key = process.env.STRIPE_SECRET_KEY || process.env.STRIPE_API_KEY;
  if (!key) return null;

  stripeInstance = new Stripe(key, { apiVersion: "2025-07-30.basil" });
  return stripeInstance;
};

type StripeCheckoutSessionParams = {
  cart: CartItem[];
  shippingCost: number;
  orderId: number;
};

/**
 * Cria uma sessão de checkout no Stripe.
 * Se o Stripe não estiver configurado, lança erro com mensagem amigável.
 */
export const createStripeCheckoutSession = async ({
  cart,
  shippingCost,
  orderId,
}: StripeCheckoutSessionParams) => {
  const stripe = getStripeNullable();
  if (!stripe) {
    // lança para o handler HTTP capturar e retornar 503/500 amigável.
    throw new Error("Pagamento indisponível no momento: STRIPE_SECRET_KEY não configurada.");
  }

  const stripeLineItems: Stripe.Checkout.SessionCreateParams.LineItem[] = [];

  for (const item of cart) {
    const product = await getProduct(item.productId);
    if (product) {
      stripeLineItems.push({
        price_data: {
          product_data: { name: product.label },
          currency: "BRL",
          unit_amount: Math.round(product.price * 100),
        },
        quantity: item.quantity,
      });
    }
  }

  if (shippingCost > 0) {
    stripeLineItems.push({
      price_data: {
        product_data: { name: "Frete" },
        currency: "BRL",
        unit_amount: Math.round(shippingCost * 100),
      },
      quantity: 1,
    });
  }

  const session = await stripe.checkout.sessions.create({
    line_items: stripeLineItems,
    mode: "payment",
    metadata: { orderId: orderId.toString() },
    success_url: `${getFrontendURL()}/cart/success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${getFrontendURL()}/my-orders`,
  });

  return session;
};

/**
 * Valida um evento recebido do webhook Stripe.
 * Retorna o evento ou null (se invalid).
 */
export const getConstructEvent = (rawBody: string, sig: string, webhookKey: string) => {
  const stripe = getStripeNullable();
  if (!stripe) {
    console.warn("Webhook recebido mas STRIPE_SECRET_KEY não está configurada.");
    return null;
  }

  try {
    return stripe.webhooks.constructEvent(rawBody, sig, webhookKey);
  } catch (error) {
    console.error("Erro ao construir evento Stripe:", error);
    return null;
  }
};

/**
 * Recupera uma sessão de checkout pelo ID. Retorna a sessão ou lança erro se Stripe não configurado.
 */
export const getStripeCheckoutSession = async (sessionId: string) => {
  const stripe = getStripe();
  return await stripe.checkout.sessions.retrieve(sessionId);
};
