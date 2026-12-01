import express from "express";
import CaptureController from "../controller/capture.controller.js";

const router = express.Router();

router.get("/", CaptureController.listCaptures);

export default router;
