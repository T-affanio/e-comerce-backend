import { CartItem } from "./cart-item";

export type createPaymentLinkparams = {
  cart: CartItem[];
  shippingCost: number;
  orderId: number;
};
