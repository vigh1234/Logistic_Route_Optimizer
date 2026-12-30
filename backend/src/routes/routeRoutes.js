const router = require("express").Router();
const controller = require("../controllers/routeController");
const { authenticate, authorizeRoles } = require("../middlewares/authMiddleware");
const validate = require("../middlewares/validate");
const { createRouteSchema, routeListSchema } = require("../middlewares/validators/routeValidators");
const { idParamSchema } = require("../middlewares/validators/commonValidators");

router.use(authenticate);
router.get("/", validate(routeListSchema, "query"), controller.list);
router.post("/", authorizeRoles("admin"), validate(createRouteSchema), controller.createRoute);
router.delete("/:id", authorizeRoles("admin"), validate(idParamSchema, "params"), controller.remove);
module.exports = router;
