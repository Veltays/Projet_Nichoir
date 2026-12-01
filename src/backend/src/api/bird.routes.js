import express from "express";
import { listBirds } from "../controller/bird.controller.js";

const router = express.Router();


// getter
router.get("/", listBirds);
router.get("/:id", listBirds);


// add a new bird
router.post("/", listBirds);


export default router;
