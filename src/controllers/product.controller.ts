import { RequestHandler } from "express";
import { getProductsSchemas } from "../schemas/get-product-schema";
import {
  getAllProducts,
  getProduct,
  getProductFromSmaeCategory,
  incrementProductView,
} from "../services/products.service";
import { getAbsoluteImagemUrl } from "../utils/get-absolute-image";
import { getOneProductSchema } from "../schemas/get-one-produtc-schema";
import { getCategory } from "../services/category.service";
import { getRelatedProductsSchema } from "../schemas/get-product-related-schema";
import { getReletdProductQuerySchema } from "../schemas/get-one-product-query-schema";

export const getProducts: RequestHandler = async (req, res) => {
  const parseResult = getProductsSchemas.safeParse(req.query);
  if (!parseResult.success) {
    res.status(400).json({ error: "Parametrors inválidos" });
    return;
  }
  const { metadata, orderBy, limit } = parseResult.data;
  const parsedLimit = limit ? parseInt(limit) : undefined;
  const parsedMetadata = metadata ? JSON.parse(metadata) : undefined;

  const products = await getAllProducts({
    metadata: parsedMetadata,
    order: orderBy,
    limit: parsedLimit,
  });

  const productsWithAbsoluteUrl = products.map((product) => ({
    ...product,
    image: product.image ? getAbsoluteImagemUrl(product.image) : null,
    liked: false, //TODO: Onec have like funcionality,fetch this
  }));

  res.json({ error: null, products: productsWithAbsoluteUrl });
};

export const getOneProduct: RequestHandler = async (req, res) => {
  const paramsResult = getOneProductSchema.safeParse(req.params);
  if (!paramsResult.success) {
    res.status(400).json({ error: "Parametros inavlidos" });
    return;
  }
  const { id } = paramsResult.data;

  //getting products
  const product = await getProduct(Number(id)); //possivel erro por nao ser parseInt
  if (!product) {
    res.json({ error: "Produto nao foi localizado" });
    return;
  }

  const productsWithAbsoluteImages = {
    ...product,
    images: product.images.map((img) => getAbsoluteImagemUrl(img)),
  };

  //geting category
  const category = await getCategory(product.categoryId);

  //increment view count
  await incrementProductView(product.id);
  res.json({
    error: null,
    product: productsWithAbsoluteImages,
    category,
  });
};

export const getRelatedProducts: RequestHandler = async (req, res) => {
  const paramsResult = getRelatedProductsSchema.safeParse(req.params);
  const queryResult = getReletdProductQuerySchema.safeParse(req.query);

  if (!paramsResult.success || !queryResult.success) {
    res.status(400).json({ error: "Parametros invalidos" });
    return;
  }

  const { id } = paramsResult.data;
  const { limit } = queryResult.data;

  const products = await getProductFromSmaeCategory(
    Number(id),
    limit ? Number(limit) : undefined
  );

  const productsWithAbsoluteUrl = products.map((product) => ({
    ...product,
    image: product.image ? getAbsoluteImagemUrl(product.image) : null,
    liked: false, //TODO: Onec have like funcionality,fetch this
  }));

  res.json({ error: null,products:productsWithAbsoluteUrl });
};
