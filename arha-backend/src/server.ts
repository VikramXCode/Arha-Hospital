import { createServer } from "http";
import app from "./app";
import { logger } from "./lib/logger";
import { initSocket } from "./lib/socket";
// ❌ Redis disabled for now
// import { initRedis } from "./lib/redis";

import { env } from "./config/env";
import { monitorStuckAppointments } from "./modules/appointment/appointment.monitor";

const PORT = env.PORT;
const server = createServer(app);



initSocket(server);

// Background monitor (keep this)
setInterval(() => {
  void monitorStuckAppointments();
}, 5 * 60 * 1000);

// Error handling
process.on("uncaughtException", (error) => {
  logger.fatal({ error, stack: error.stack }, "Uncaught exception");
  process.exit(1);
});

process.on("unhandledRejection", (reason) => {
  logger.fatal({ reason }, "Unhandled promise rejection");
  process.exit(1);
});

// Start server
server.listen(PORT, () => {
  logger.info(`Server running on port ${PORT} in ${env.NODE_ENV} mode`);
});