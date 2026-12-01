import express from "express";
import birdRoutes from "./bird.routes.js";
import classifyRoutes from "./classify.route.js";

const apiRouter = express.Router();

apiRouter.use("/birds", birdRoutes);
apiRouter.use("/classify", classifyRoutes);

export default apiRouter;
