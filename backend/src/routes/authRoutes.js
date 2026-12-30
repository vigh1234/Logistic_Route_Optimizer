const router = require("express").Router();
const controller = require("../controllers/authController");
const { authenticate, authorizeRoles } = require("../middlewares/authMiddleware");
const validate = require("../middlewares/validate");
const { signupSchema, loginSchema, roleSchema } = require("../middlewares/validators/authValidators");
const { idParamSchema, pageQuerySchema } = require("../middlewares/validators/commonValidators");

module.exports = (authLimiter) => {
  router.post("/signup", authLimiter, validate(signupSchema), controller.signup);
  router.post("/login", authLimiter, validate(loginSchema), controller.login);
  router.get("/me", authenticate, controller.me);
  router.get("/users", authenticate, authorizeRoles("admin"), validate(pageQuerySchema, "query"), controller.listUsers);
  router.patch("/users/:id/role", authenticate, authorizeRoles("admin"),
    validate(idParamSchema, "params"), validate(roleSchema), controller.updateRole);
  return router;
};
