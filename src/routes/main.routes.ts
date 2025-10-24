import { Router } from "express";
import { getBanners } from "../controllers/banner.controller";
import {getOneProduct,getProducts,getRelatedProducts,} from "../controllers/product.controller";
import { getCategoryWithMetadata } from "../controllers/category.controller";
import { calculeShipping, cartMount, finish } from "../controllers/cart.controller";
import * as userController from "../controllers/user.controller";
import { authMiddleware } from "../middlewares/auth";
import * as webhookController from "../controllers/webhook.controller"
import { getOrder, getOrderBysessionId, listOrders } from "../controllers/order.controller";

export const routes = Router();

routes.get("/ping", (req, res) => {
  res.json({ pong: true });
});

routes.get("/banners", getBanners);
routes.get("/products", getProducts);
routes.get("/product/:id", getOneProduct);
routes.get("/product/:id/related", getRelatedProducts);
routes.get("/category/:slug/metadata", getCategoryWithMetadata);
routes.post("/cart/mount", cartMount);
routes.get("/cart/shipping",calculeShipping)
routes.post('/user/register',userController.register)
routes.post("/user/login",userController.login)
routes.post("/user/addresses",authMiddleware,userController.addAddresses)
routes.get("/user/addresses",authMiddleware,userController.getAddresses)
routes.post('/cart/finish',authMiddleware,finish)
routes.post('/webhook/stripe',webhookController.stripe)
routes.get("/orders/session",getOrderBysessionId)
routes.get("/orders",authMiddleware,listOrders)
routes.get("/orders/:id",authMiddleware,getOrder)