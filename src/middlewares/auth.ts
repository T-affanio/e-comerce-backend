import { NextFunction, Request, Response } from "express";
import { getUserIdByToken } from "../utils/get-user-id-by-token";

export const authMiddleware = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const authHedaer = req.headers["authorization"];
  if (!authHedaer) {
    res.status(400).json({ error: "Acesso negado" });
    return;
  }
  const tokenSplit = authHedaer.split("Bearer ");
  if (!tokenSplit[1]) {
    res.status(401).json({ error: "Acesso negado" });
    return;
  }

  const token = tokenSplit[1];
  const userId = await getUserIdByToken(token);
  if(!userId) {
    res.status(400).json({error:'Acesso negado'})
    return;
  }

  (req as any).userId = userId;
  next();

};
