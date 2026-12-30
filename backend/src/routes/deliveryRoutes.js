const router = require("express").Router();
const controller = require("../controllers/deliveryController");
const { authenticate, authorizeRoles } = require("../middlewares/authMiddleware");
const validate = require("../middlewares/validate");
const { createDeliverySchema, updateStatusSchema, deliveryListSchema } = require("../middlewares/validators/deliveryValidators");
const { idParamSchema } = require("../middlewares/validators/commonValidators");

router.use(authenticate);
router.get("/", validate(deliveryListSchema, "query"), controller.list);
router.post("/", authorizeRoles("admin", "dispatcher"), validate(createDeliverySchema), controller.create);
router.get("/:id", validate(idParamSchema, "params"), controller.get);
router.patch("/:id/status", authorizeRoles("admin", "dispatcher"),
  validate(idParamSchema, "params"), validate(updateStatusSchema), controller.updateStatus);
module.exports = router;
