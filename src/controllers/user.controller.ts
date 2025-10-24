import { RequestHandler } from "express";
import { registerSchema } from "../schemas/register-schema";
import { createAddress, createUser, logUser } from "../services/user.service";
import { loginSchema } from "../schemas/login-schema";
import { addAddressesSchema } from "../schemas/add-addresses-schema";
import { getAddressesFromUserId } from "../utils/get-addresses";

export const register: RequestHandler = async (req, res) => {
  const result = registerSchema.safeParse(req.body);
  if (!result.success) {
    res.status(400).json({ error: "Dados invalidos" });
    return;
  }
  const { name, email, password } = result.data;

  const user = await createUser(name, email, password);
  if (!user) {
    res.status(400).json({ error: "Esse E-mail já está sendo utilizado" });
    return;
  }

  res.status(201).json({ error: null, user });
};

export const login: RequestHandler = async (req, res) => {
  const result = loginSchema.safeParse(req.body);
  if (!result.success) {
    res.status(400).json({ error: "Dados invalidos" });
    return;
  }
  const { email, password } = result.data;
  const token = await logUser(email, password);
  if (!token) {
    res.status(400).json({ error: "Acesso negado" });
    return;
  }
  res.json({ error: null, token });
};

export const addAddresses: RequestHandler = async (req, res) => {
  const userId = (req as any).userId;
  if (!userId) {
    res.status(401).json({ error: "Acesso negado" });
    return;
  }

  const result = addAddressesSchema.safeParse(req.body);
  if (!result.success) {
    res.status(400).json({ error: "Dados invalidos" });
    return;
  }

  const address = await createAddress(userId,result.data);
  if(!address){
    res.status(400).json({error:"aconteceu algum erro"})
  }

  res.status(201).json({ error: null,address });
};


export const getAddresses :RequestHandler = async (req,res) => {
  const userId = (req as any).userId;
  if(!userId){
    res.status(401).json({error:"Acesso negado"});
    return
  }

  const addresses = await getAddressesFromUserId(userId)

  res.json({error:null,addresses})
}