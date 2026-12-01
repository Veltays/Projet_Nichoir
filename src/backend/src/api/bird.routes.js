import express from "express";
import BirdController from "../controller/bird.controller.js";

const router = express.Router();

router.get("/", BirdController.listBirds);
router.get("/:id", BirdController.getBirdById);
router.post("/", BirdController.addBird);
router.put("/:id", BirdController.updateBird);
router.delete("/:id", BirdController.deleteBird);

export default router;
