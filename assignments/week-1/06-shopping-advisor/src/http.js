import express from "express";

/** Thrown by request validators; answered with HTTP 400. */
export class ValidationError extends Error {}

const MAX_TEXT_LENGTH = 4000;

/** Returns the trimmed value of a required, non-blank string field. */
export function requireString(body, field, maxLength = MAX_TEXT_LENGTH) {
  const value = body[field];
  if (typeof value !== "string" || !value.trim()) {
    throw new ValidationError(`${field} must be a non-empty string`);
  }
  if (value.length > maxLength) {
    throw new ValidationError(`${field} must be at most ${maxLength} characters`);
  }
  return value.trim();
}

/**
 * Builds an Express app with one POST route.
 *
 * validate(body) returns clean input or throws ValidationError (400).
 * run(input) returns the answer text. A thrown error or blank text gives 502.
 */
export function createJsonApp(path, validate, run) {
  const app = express();
  app.use(express.json({ limit: "32kb" }));

  app.post(path, async (req, res) => {
    let input;
    try {
      input = validate(req.body ?? {});
    } catch (error) {
      if (!(error instanceof ValidationError)) throw error;
      return res.status(400).json({ error: error.message });
    }

    try {
      const response = (await run(input))?.trim();
      if (!response) throw new Error("Model returned an empty answer");
      return res.json({ response });
    } catch (error) {
      console.error("AI request failed:", error.message);
      return res.status(502).json({ error: "AI service failed" });
    }
  });

  // Malformed or oversized JSON bodies.
  app.use((error, _req, res, _next) => {
    const status = error.status ?? 500;
    res.status(status).json({ error: status === 413 ? "Request body is too large" : status < 500 ? "Invalid JSON request body" : "Server error" });
  });

  return app;
}
