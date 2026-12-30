const { z } = require("zod");
const { objectId, pageFields, search } = require("./commonValidators");

const amount = z.number().nonnegative().max(1e9);
const trafficMultiplier = z.number().min(0.1).max(10);

exports.createRouteSchema = z.object({
  sourceHub: objectId,
  destinationHub: objectId,
  distance: amount,
  travelTime: amount,
  fuelCost: amount,
  trafficMultiplier: trafficMultiplier.optional(),
  isBlocked: z.boolean().optional()
});
exports.trafficUpdateSchema = z.object({
  routeId: objectId,
  trafficMultiplier: trafficMultiplier.optional(),
  isBlocked: z.boolean().optional()
}).refine((value) => value.trafficMultiplier !== undefined || value.isBlocked !== undefined, {
  message: "Provide trafficMultiplier or isBlocked"
});
exports.optimizeQuerySchema = z.object({ source: objectId, destination: objectId });
exports.routeListSchema = z.object({
  ...pageFields, search, condition: z.enum(["clear", "congested", "blocked"]).optional()
});
exports.eventListSchema = z.object({ limit: z.coerce.number().int().min(1).max(50).default(10) });
exports.topRoutesSchema = z.object({ limit: z.coerce.number().int().min(1).max(5).default(5) });
exports.cyclesSchema = z.object({ limit: z.coerce.number().int().min(1).max(200).default(50) });
