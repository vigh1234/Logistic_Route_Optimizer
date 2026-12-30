/** Case-insensitive "contains" match with user input escaped. */
const containsText = (text) => ({ $regex: text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), $options: "i" });

/** Standard list response: rows plus paging details. */
const paginated = ({ items, total }, { page, limit }) => ({
  success: true,
  data: items,
  pagination: { page, limit, total, pages: Math.max(Math.ceil(total / limit), 1) }
});

module.exports = { containsText, paginated };
