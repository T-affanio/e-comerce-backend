import { CartItem } from "../types/cart-item";

export type StripeCheckoutSessionParams = {
  cart: CartItem[];
  shippingCost: number;
  orderId: number;
};