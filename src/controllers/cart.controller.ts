import { RequestHandler } from "express";
import { cartMountSchema } from "../schemas/cart-mount-schema";
import { getProduct } from "../services/products.service";
import { getAbsoluteImagemUrl } from "../utils/get-absolute-image";
import { calculateShippingSchema } from "../schemas/calculete-shipping-schema";
import { cartFinishSchema } from "../schemas/car-finish-schema";
import { getAdressById } from "../utils/get-addresses";
import { error } from "console";
import { createOrder } from "../services/order.service";
import { createPaymentLink } from "../services/payment.service";

export const cartMount: RequestHandler = async (req, res) => {
  const parseResult = cartMountSchema.safeParse(req.body);
  if (!parseResult.success) {
    res.status(400).json({ error: "Array de ids invalidos" });
    return;
  }
  const { ids } = parseResult.data;

  let products = [];
  for (let id of ids) {
    const product = await getProduct(id);
    if (product) {
      products.push({
        id: product.id,
        label: product.label,
        price: product.price,
        image: product.images[0]
          ? getAbsoluteImagemUrl(product.images[0])
          : null,
      });
    }
  }

  res.json({ error: null, products });
};

export const calculeShipping: RequestHandler = async (req, res) => {
  const parseResult = calculateShippingSchema.safeParse(req.query);
  if (!parseResult.success) {
    res.status(400).json({ error: "CEP invalido" });
    return;
  }
  const { zipcode } = parseResult.data;

  res.json({ error: null, zipcode, cost: 7, days: 3 });
};

export const finish: RequestHandler = async (req, res) => {
  const userId = (req as any).userId;
  if (!userId) {
    res.status(401).json({ error: "Acesso negado" });
    return;
  }

  const result = cartFinishSchema.safeParse(req.body);
  if (!result.success) {
    res.status(400).json({ error: "Carrinho inexistente" });
    return;
  }
  const { cart, addressId } = result.data;
  const address = await getAdressById(userId, addressId);
  if (!address) {
    res.status(400).json({ error: "Endereço inválido " });
    return;
  }

  const shippingCost = 7; // TODO:temporario
  const shippingDays = 3; // TODO:temporario

  const orderId = await createOrder({
    userId,
    address,
    shippingCost,
    shippingDays,
    cart,
  });

  if (!orderId) {
    res.status(400).json({ error: "Ocorreu um erro " });
    return;
  }

  let url = await createPaymentLink({
    cart,
    shippingCost,
    orderId,
  });
  if (!url) {
    res.status(400).json({ error: "Ocorreu um erro" });
    return;
  }

  res.status(201).json({ error: null, url });
};
