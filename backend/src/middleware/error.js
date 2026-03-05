import { ZodError } from "zod";

export function errorHandler(err, req, res, next) {
  console.error(err);

  // Zod validation errors
  if (err instanceof ZodError) {
    return res.status(400).json({
      message: "Validation error",
      errors: err.errors.map((e) => ({
        field: e.path.join("."),
        message: e.message,
      })),
    });
  }

  // Prisma known errors
  if (err.code === "P2002") {
    return res.status(409).json({ message: "Duplicate entry — record already exists" });
  }
  if (err.code === "P2025") {
    return res.status(404).json({ message: "Record not found" });
  }

  // Multer file size
  if (err.code === "LIMIT_FILE_SIZE") {
    return res.status(413).json({ message: "File too large — max 10 MB" });
  }

  res.status(err.status || 500).json({
    message: err.message || "Internal server error",
  });
}