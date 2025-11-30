const logger = require("../utils/logger");

function errorHandler(err, req, res, next) {
  logger.error(err.stack || err.message || err);
  const status = err.status || 500;
  const response = {
    success: false,
    message: err.message || "Internal Server Error",
  };
  if (process.env.NODE_ENV !== "production") {
    response.details = err.stack;
  }
  res.status(status).json(response);
}

module.exports = { errorHandler };
