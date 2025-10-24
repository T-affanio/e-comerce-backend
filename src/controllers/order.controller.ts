import { RequestHandler } from "express";
import { getOrderSessionByIdSchema } from "../schemas/get-order-by-session-id-schema";
import { getOrderIdfromSession } from "../services/payment.service";
import { getOrderById, getUserOrders } from "../services/order.service";
import { getOrderSchema } from "../schemas/get-order-schema";
import { getAbsoluteImagemUrl } from "../utils/get-absolute-image";
import { error } from "console";

export const getOrderBysessionId: RequestHandler = async (req, res) => {
  const result = getOrderSessionByIdSchema.safeParse(req.query);
  if (!result.success) {
    res.status(400).json({ error: "Session ID não enviao" });
    return;
  }

  const { session_id } = result.data;

  const orderId = await getOrderIdfromSession(session_id);
  if (!orderId) {
    res.status(400).json({ error: "Ocorreu um erro " });
    return;
  }
  res.json({ error: null, orderId });
};

export const listOrders: RequestHandler = async (req, res) => {
  const userId = (req as any).userId;
  if (!userId) {
    res.status(401).json({ error: "Acesso negado" });
    return;
  }

  const orders = await getUserOrders(userId);
  res.json({ error: null, orders });
};

export const getOrder: RequestHandler = async (req, res) => {
  const userId = (req as any).userId;
  if (!userId) {
    res.status(401).json({ error: "Acesso negado" });
    return;
  }

  const result = getOrderSchema.safeParse(req.params);
  if (!result.success) {
    res.status(400).json({ error: "ID invalido" });
    return;
  }

  const { id } = result.data;
  const order = await getOrderById(parseInt(id), userId);
  if (!order) {
    res.status(404).json({ error: "Pedido nao encontrado" });
    return;
  }

  const itemsWithAbsoluteUrl = order.orderItems.map(item => ({
    ...item,
    product:{
      ...item.product,
     image: item.product.image && item.product.image.length > 0 
  ? getAbsoluteImagemUrl(item.product.image[0].url)
  : null

    }
  }));

  res.json({
    error:null,
    order:{
      ...order,
      orderItems:itemsWithAbsoluteUrl
    }
  })

};
