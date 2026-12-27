export const errorHandler = (err, req, res, next) => {
  console.error("Unhandled error:", err.message);

  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ error: "Invalid JSON payload." });
  }

  return res.status(500).json({
    error: "Internal server error."
  });
};
