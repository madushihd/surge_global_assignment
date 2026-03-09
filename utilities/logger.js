

const { createLogger, format, transports } = require("winston");
const path                                   = require("path");
const fs                                     = require("fs");

// Ensure the logs directory exists
const LOG_DIR = path.resolve(__dirname, "../logs");
if (!fs.existsSync(LOG_DIR)) {
  fs.mkdirSync(LOG_DIR, { recursive: true });
}

const logger = createLogger({
  level: process.env.LOG_LEVEL || "info",

  format: format.combine(
    format.timestamp({ format: "YYYY-MM-DD HH:mm:ss" }),
    format.errors({ stack: true }),
    format.splat(),
    format.json()
  ),

  transports: [
    // Readable console output
    new transports.Console({
      format: format.combine(
        format.colorize(),
        format.printf(({ timestamp, level, message, ...meta }) => {
          const metaStr = Object.keys(meta).length ? ` ${JSON.stringify(meta)}` : "";
          return `[${timestamp}] ${level}: ${message}${metaStr}`;
        })
      ),
    }),

    // Full run log
    new transports.File({
      filename: path.join(LOG_DIR, "test-run.log"),
      maxsize:  10 * 1024 * 1024,   // 10 MB
      maxFiles: 5,
      tailable: true,
    }),

    // Errors only
    new transports.File({
      filename: path.join(LOG_DIR, "errors.log"),
      level:    "error",
      maxsize:  5 * 1024 * 1024,
      maxFiles: 3,
    }),
  ],
});

module.exports = logger;
