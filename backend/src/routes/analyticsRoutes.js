const router = require("express").Router();
const controller = require("../controllers/analyticsController");
const { authenticate } = require("../middlewares/authMiddleware");
const validate = require("../middlewares/validate");
const { topRoutesSchema, cyclesSchema } = require("../middlewares/validators/routeValidators");

router.use(authenticate);
router.get("/top-routes", validate(topRoutesSchema, "query"), controller.topRoutes);
router.get("/cycles", validate(cyclesSchema, "query"), controller.cycles);
router.get("/summary", controller.summary);
router.get("/network", controller.network);
module.exports = router;
