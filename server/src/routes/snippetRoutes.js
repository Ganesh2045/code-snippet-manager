import { Router } from "express";
import { asyncHandler } from "../middlewares/asyncHandler.js";
import * as controller from "../controllers/snippetController.js";


const router = Router();

router.route("/")
  .get(asyncHandler(controller.getSnippets))
  .post(asyncHandler(controller.createSnippet));

router.route("/:id")
  .get(asyncHandler(controller.getSnippet))
  .put(asyncHandler(controller.updateSnippet))
  .delete(asyncHandler(controller.deleteSnippet));

export default router;
