// ...imports

import { prisma } from "../libs/prisma";
import { CreateOrderParams } from "../types/create-order-params";
import { getProduct } from "./products.service";

export const createOrder = async ({
  userId,
  address,
  shippingCost,
  shippingDays,
  cart,
}: CreateOrderParams) => {
  let subtotal = 0;
  const orderItems = [];

  for (const cartItem of cart) {
    const product = await getProduct(cartItem.productId);
    if (!product) continue;

    subtotal += product.price * cartItem.quantity;

    orderItems.push({
      quantity: cartItem.quantity,
      price: product.price,
      product: {
        connect: { id: product.id }, // <<--- conecta pela relação (recomendado)
      },
    });
  }
  let total = subtotal + shippingCost;

  const order = await prisma.order.create({
    data: {
      userId,
      total,
      shippingCost,
      shippingDays,
      shippingZipcode: address.zipcode,
      shippingStreet: address.street,
      shippingNumber: address.number,
      shippingCity: address.city,
      shippingState: address.state,
      shippingCountry: address.country,
      shippingComplement: address.complement,
      orderItems: {
        create: orderItems,
      },
    },
  });

  if (!order) return null;
  return order.id;
};

export const updateOrderStatus = async (
  orderId: number,
  status: "paid" | "cancelled"
) => {
  await prisma.order.update({
    where: { id: orderId },
    data: { status },
  });
};

export const getUserOrders = async (userId: number) => {
  return await prisma.order.findMany({
    where: { userId },
    select: {
      id: true,
      status: true,
      total: true,
      createdAt: true,
    },
    orderBy: { createdAt: "desc" },
  });
};
export const getOrderById = async (id: number, userId: number) => {
  const order = await prisma.order.findFirst({
    where: { id, userId },
    select: {
      id: true,
      status: true,
      total: true,
      shippingCost: true,
      shippingDays: true,
      shippingCity: true,
      shippingComplement: true,
      shippingNumber: true,
      shippingStreet: true,
      shippingState: true,
      shippingCountry: true,
      shippingZipcode: true,
      createdAt: true,
      orderItems: {
        select: {
          id: true,
          quantity: true,
          price: true,
          product: {
            select: {
              id: true,
              label: true,
              price: true,
              image: {
                take: 1,
                orderBy: { id: "asc" },
              },
            },
          },
        },
      },
    },
  });
  if (!order) return null;

  return {
    ...order,
    orderItem: order.orderItems.map((item) => ({
      ...item,
      product: {
        ...item.product,
        image: item.product.image[0] ? `media/products/${item.product.image[0].url}` : null,
        images: undefined,
      },
    })),
  };
};
