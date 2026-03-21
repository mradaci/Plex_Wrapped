import pino from "pino";
import path from "path";

const LOG_FILE = process.env.LOG_FILE ?? "./logs/app.log";
const LOG_LEVEL = process.env.LOG_LEVEL ?? "info";
const isDev = process.env.NODE_ENV !== "production";

// Ensure log directory exists (sync, runs once at module load)
import fs from "fs";
const logDir = path.dirname(LOG_FILE);
if (!fs.existsSync(logDir)) {
  fs.mkdirSync(logDir, { recursive: true });
}

const transports = isDev
  ? pino.transport({ target: "pino-pretty", options: { colorize: true } })
  : pino.transport({
      targets: [
        { target: "pino/file", options: { destination: LOG_FILE } },
        { target: "pino/file", options: { destination: 1 } }, // stdout
      ],
    });

export const logger = pino({ level: LOG_LEVEL }, transports);
