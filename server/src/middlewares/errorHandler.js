import mongoose from "mongoose";
import { ZodError } from "zod";

export const errorHandler = (err, req, res, _next) => {
  // Zod validation errors
  if (err instanceof ZodError || err?.name === "ZodError") {
    const issues = err.errors || err.issues || [];
    return res.status(400).json({
      success: false,
      error: {
        message: "Validation failed",
        details: issues.map((e) => ({
          field: Array.isArray(e.path) ? e.path.join(".") : "",
          message: e.message,
        })),
      },
    });
  }

  // Invalid MongoDB ObjectId
  if (err instanceof mongoose.Error.CastError) {
    return res.status(400).json({
      success: false,
      error: { message: `Invalid ID format: ${err.value}` },
    });
  }

  // Mongoose schema validation error
  if (err instanceof mongoose.Error.ValidationError) {
    return res.status(400).json({
      success: false,
      error: {
        message: Object.values(err.errors)
          .map((e) => e.message)
          .join(", "),
      },
    });
  }

  const statusCode = err.statusCode || 500;
  return res.status(statusCode).json({
    success: false,
    error: { message: err.message || "Internal server error" },
  });
};
