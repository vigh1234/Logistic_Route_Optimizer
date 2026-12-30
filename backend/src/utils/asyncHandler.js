/** Sends rejected promises from a controller to the global error handler. */
module.exports = (handler) => (req, res, next) => Promise.resolve(handler(req, res, next)).catch(next);
