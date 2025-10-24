import { prisma } from "../libs/prisma"

export const getUserIdByToken = async (token:string) => {
    const user= await prisma.user.findFirst({
        where:{token}
    });
    if(!user) return null;
    return user.id


}