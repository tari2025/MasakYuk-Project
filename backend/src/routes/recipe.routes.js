import { Router } from "express";
import * as recipeController from "../controllers/recipe.controller.js";
import {
  validate,
  recipeQuerySchema,
  idParamSchema,
  createRecipeSchema,
} from "../middleware/validate.js";

const router = Router();

router.get("/categories", recipeController.getCategories);
router.get("/stats", recipeController.getStats);
router.get("/", validate(recipeQuerySchema, "query"), recipeController.getAll);
router.get("/:id", validate(idParamSchema, "params"), recipeController.getById);
router.post("/", validate(createRecipeSchema, "body"), recipeController.create);

export default router;
