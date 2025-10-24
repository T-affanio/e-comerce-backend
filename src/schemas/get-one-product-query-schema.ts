import z from "zod";

export const getReletdProductQuerySchema = z.object({
  limit: z.string().regex(/^\d+$/).optional(),
});
