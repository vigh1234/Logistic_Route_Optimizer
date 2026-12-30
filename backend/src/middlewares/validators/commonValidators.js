const { z } = require("zod");

const objectId = z.string().regex(/^[0-9a-fA-F]{24}$/, "Must be a valid MongoDB ObjectId");
const pageFields = {
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20)
};
const search = z.string().trim().max(80).optional().transform((value) => value || undefined);

module.exports = { objectId, pageFields, search, idParamSchema: z.object({ id: objectId }), pageQuerySchema: z.object(pageFields) };
