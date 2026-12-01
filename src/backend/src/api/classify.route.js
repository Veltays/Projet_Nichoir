import express from "express";
import ClassifyController from "../controller/classify.controller.js";

const router = express.Router();


router.get("/:id", ClassifyController.classifyBirdById);


export default router;
