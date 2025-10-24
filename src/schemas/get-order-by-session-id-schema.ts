import z from "zod";

export const getOrderSessionByIdSchema = z.object({
    session_id:z.string()
})