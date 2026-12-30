const router = require("express").Router();
const { updateTraffic, recentEvents } = require("../controllers/trafficController");
const { authenticate, authorizeRoles } = require("../middlewares/authMiddleware");
const validate = require("../middlewares/validate");
const { trafficUpdateSchema, eventListSchema } = require("../middlewares/validators/routeValidators");

router.use(authenticate);
router.post("/update", authorizeRoles("admin", "dispatcher"), validate(trafficUpdateSchema), updateTraffic);
router.get("/events", validate(eventListSchema, "query"), recentEvents);
module.exports = router;
