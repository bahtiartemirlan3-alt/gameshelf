import express from "express";
import {
  listGames,
  getGame,
  addGame,
  editGame,
  removeGame
} from "../controllers/gameController.js";
import { validateId } from "../middleware/validateId.js";

const router = express.Router();

router.get("/", listGames);
router.get("/:id", validateId, getGame);
router.post("/", addGame);
router.put("/:id", validateId, editGame);
router.delete("/:id", validateId, removeGame);

export default router;
