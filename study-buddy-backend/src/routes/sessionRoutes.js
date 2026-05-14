import express from "express";
import { protect } from "../middleware/authMiddleware.js";
import { createSession, getSessions, getSession, joinSession } from "../controllers/sessionController.js";

const router = express.Router();

router.get("/",          getSessions);
router.get("/:id",       getSession);
router.post("/",  protect, createSession);
router.post("/:id/join", protect, joinSession);

export default router;