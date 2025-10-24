import { prisma } from "../libs/prisma";

export const getAddressesFromUserId = async (userId: number) => {
  return await prisma.userAddress.findMany({
    where: { userId },
    select: {
      id: true,
      zipcode: true,
      street: true,
      number: true,
      city: true,
      state: true,
      country: true,
      complement: true,
    },
  });
};

export const getAdressById = async (userId: number, addressId: number) => {
  return prisma.userAddress.findFirst({
    where: { id: addressId, userId },
    select: {
      id: true,
      zipcode: true,
      street: true,
      number: true,
      city: true,
      state: true,
      country: true,
      complement: true,
    },
  });
};
