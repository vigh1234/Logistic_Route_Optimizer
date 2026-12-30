const { z } = require("zod");
const { objectId, pageFields, search } = require("./commonValidators");

const status = z.enum(["pending", "in-transit", "completed", "cancelled"]);
exports.createDeliverySchema = z.object({
  sourceHub: objectId,
  destinationHub: objectId,
  description: z.string().trim().max(200).optional()
});
exports.updateStatusSchema = z.object({ status });
exports.deliveryListSchema = z.object({ ...pageFields, search, status: status.optional() });
