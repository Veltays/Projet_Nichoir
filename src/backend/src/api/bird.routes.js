import express from "express";
import BirdController from "../controller/bird.controller.js";
import { sendError } from "../core/response.js";

const router = express.Router();

router.param("id", (request, response, next, value) => {
    const id = Number(value);
    if (!/^\d+$/.test(value) || !Number.isSafeInteger(id) || id < 1) {
        return sendError(response, "Identifiant d’oiseau invalide", 400);
    }

    request.birdId = id;
    next();
});

router.get("/", BirdController.listBirds);
router.get("/:id", BirdController.getBirdById);
router.post("/", BirdController.addBird);
router.put("/:id", BirdController.updateBird);
router.delete("/:id", BirdController.deleteBird);

export default router;
