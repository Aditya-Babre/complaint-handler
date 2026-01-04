import { Router } from "express";
import { getTitleAndCategory } from "../geminiApi/api.js";
import { verifyJwt } from "../middleware/auth.middleware.js";

const router = Router();

router.post("/generate", verifyJwt, getTitleAndCategory);

export default router;

