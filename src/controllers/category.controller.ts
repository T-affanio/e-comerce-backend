import { RequestHandler } from "express";
import {
  getCategoryBySlug,
  getcategoryMetadata,
} from "../services/category.service";

export const getCategoryWithMetadata: RequestHandler = async (req, res) => {
  const { slug } = req.params;

  const category = await getCategoryBySlug(slug);
  if (!category) {
    res.json({ error: "Categoria nao encontrada" });
    return;
  }

  const metadata = await getcategoryMetadata(category.id);

  res.json({ error: null, category,metadata});
};
