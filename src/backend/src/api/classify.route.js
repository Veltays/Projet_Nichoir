import express from "express";
import ClassifyController from "../controller/bird.controller.js";

const router = express.Router();


router.get("/:id", ClassifyController.classidfyBirdById);


export default router;
