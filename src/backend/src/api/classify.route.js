import express from "express";
import ClassifyController from "../controller/classify.controller.js";

const router = express.Router();

const imageUpload = express.raw({
    type: ["image/jpeg", "image/png", "image/webp"],
    limit: "8mb",
    inflate: false
});

router.post("/", imageUpload, ClassifyController.classifyUpload);
router.get("/:id", ClassifyController.classifyBirdById);


export default router;
