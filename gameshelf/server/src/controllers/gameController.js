import {
  getAllGames,
  getGameById,
  createGame,
  updateGame,
  deleteGame
} from "../models/gameModel.js";

const ALLOWED_STATUSES = ["Backlog", "Playing", "Completed", "Dropped"];

const validateGamePayload = (body) => {
  if (!body || typeof body !== "object") {
    return "Request body must be a JSON object.";
  }

  const { title, platform, genre, status, rating } = body;

  if (typeof title !== "string" || title.trim().length === 0) {
    return "Field 'title' is required and must be a non-empty string.";
  }
  if (typeof platform !== "string" || platform.trim().length === 0) {
    return "Field 'platform' is required and must be a non-empty string.";
  }
  if (typeof genre !== "string" || genre.trim().length === 0) {
    return "Field 'genre' is required and must be a non-empty string.";
  }
  if (typeof status !== "string" || !ALLOWED_STATUSES.includes(status)) {
    return `Field 'status' must be one of: ${ALLOWED_STATUSES.join(", ")}.`;
  }
  if (typeof rating !== "number" || Number.isNaN(rating) || rating < 1 || rating > 10) {
    return "Field 'rating' is required and must be a number between 1 and 10.";
  }

  return null;
};

export const listGames = (req, res) => {
  const { search, status, limit } = req.query;
  const result = getAllGames({ search, status, limit });
  return res.status(200).json(result);
};

export const getGame = (req, res) => {
  const game = getGameById(req.gameId);
  if (!game) {
    return res.status(404).json({ error: `Game with id ${req.gameId} not found.` });
  }
  return res.status(200).json(game);
};

export const addGame = (req, res) => {
  const validationError = validateGamePayload(req.body);
  if (validationError) {
    return res.status(400).json({ error: validationError });
  }

  const newGame = createGame(req.body);
  return res.status(201).json(newGame);
};

export const editGame = (req, res) => {
  const validationError = validateGamePayload(req.body);
  if (validationError) {
    return res.status(400).json({ error: validationError });
  }

  const updated = updateGame(req.gameId, req.body);
  if (!updated) {
    return res.status(404).json({ error: `Game with id ${req.gameId} not found.` });
  }

  return res.status(200).json(updated);
};

export const removeGame = (req, res) => {
  const deleted = deleteGame(req.gameId);
  if (!deleted) {
    return res.status(404).json({ error: `Game with id ${req.gameId} not found.` });
  }

  return res.status(204).send();
};
