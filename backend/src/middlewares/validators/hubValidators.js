const { z } = require("zod");
const { pageFields, search } = require("./commonValidators");

const status = z.enum(["active", "inactive"]);
const fields = z.object({
  name: z.string().trim().min(2).max(80),
  city: z.string().trim().min(2).max(80),
  location: z.object({
    latitude: z.number().min(-90).max(90),
    longitude: z.number().min(-180).max(180)
  }),
  status: status.optional()
});
exports.createHubSchema = fields;
exports.updateHubSchema = fields.partial().refine((value) => Object.keys(value).length > 0, { message: "Nothing to update" });
exports.hubListSchema = z.object({ ...pageFields, search, status: status.optional() });
