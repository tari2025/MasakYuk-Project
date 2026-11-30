import { Router } from "express";
import * as articleController from "../controllers/article.controller.js";
import { validate, idParamSchema } from "../middleware/validate.js";

const router = Router();

router.get("/", articleController.getAll);
router.get("/:id", validate(idParamSchema, "params"), articleController.getById);

export default router;
