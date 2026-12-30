const router = require("express").Router();
const controller = require("../controllers/hubController");
const { authenticate, authorizeRoles } = require("../middlewares/authMiddleware");
const validate = require("../middlewares/validate");
const { createHubSchema, updateHubSchema, hubListSchema } = require("../middlewares/validators/hubValidators");
const { idParamSchema } = require("../middlewares/validators/commonValidators");

router.use(authenticate);
router.get("/", validate(hubListSchema, "query"), controller.list);
router.post("/", authorizeRoles("admin"), validate(createHubSchema), controller.create);
router.patch("/:id", authorizeRoles("admin"), validate(idParamSchema, "params"), validate(updateHubSchema), controller.update);
router.delete("/:id", authorizeRoles("admin"), validate(idParamSchema, "params"), controller.remove);
module.exports = router;
