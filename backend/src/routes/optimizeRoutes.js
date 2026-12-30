const router = require("express").Router();
const { optimize } = require("../controllers/optimizeController");
const { authenticate } = require("../middlewares/authMiddleware");
const validate = require("../middlewares/validate");
const { optimizeQuerySchema } = require("../middlewares/validators/routeValidators");

router.get("/", authenticate, validate(optimizeQuerySchema, "query"), optimize);
module.exports = router;
