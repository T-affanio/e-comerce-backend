import express,{ type Request, type Response, type NextFunction } from "express";
import cors from "cors";
import { routes } from "./routes/main.routes.js";

const server = express();
server.use(cors());
server.use(express.static("public"));
server.use('/webhook/stripe',express.raw({type:'application/json'}))

server.use(express.json());

server.use(routes);

server.use((err: any, req: Request, res: Response, next: NextFunction) => {
  console.error(err);
  res.status(500).json({ error: "Ocorreu algum erro" });
});

const port = process.env.PORT || 4000;

server.listen(port, () => {
  console.log(`e-comerce está rodando na porta ${port}`);
});
