import z from "zod";

export const getProductsSchemas = z.object({
    metadata:z.string().optional(),
    orderBy:z.enum(['views','selling','price']).optional(),
    limit:z.string().regex(/^\d+$/).optional(),
    
})