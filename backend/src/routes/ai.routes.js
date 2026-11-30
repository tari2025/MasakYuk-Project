import { Router } from "express";
import * as aiController from "../controllers/ai.controller.js";
import { aiRateLimiter } from "../middleware/rateLimiter.js";
import { validate, aiRecommendSchema } from "../middleware/validate.js";

const router = Router();

router.post(
  "/recommend",
  aiRateLimiter,
  validate(aiRecommendSchema, "body"),
  aiController.recommend
);
router.get("/recommend/history", aiController.getHistoryList);

export default router;
