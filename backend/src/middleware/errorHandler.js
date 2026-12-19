export function notFound(_req, res) {
  res.status(404).json({ message: "Route not found." });
}

export function errorHandler(error, _req, res, _next) {
  console.error(error);
  if (error.name === "ValidationError") {
    return res.status(400).json({ message: error.message });
  }
  if (error.name === "MulterError") {
    const message = error.code === "LIMIT_FILE_SIZE"
      ? "Image must be 5MB or smaller."
      : error.message;
    return res.status(400).json({ message });
  }
  if (error.code === 11000) {
    const field = Object.keys(error.keyPattern || {})[0];
    return res.status(409).json({ message: `${field || "Value"} is already in use.` });
  }
  if (error.message === "Only image files are allowed.") {
    return res.status(400).json({ message: error.message });
  }

  return res.status(500).json({ message: "An unexpected server error occurred." });
}
