// Same response shape as the existing index endpoints: data, total, current_page, per_page, last_page.
const parsePagination = (query, defaultLimit = 10) => {
  const page = Math.max(parseInt(query.page, 10) || 1, 1);
  const limit = Math.min(Math.max(parseInt(query.per_page, 10) || defaultLimit, 1), 100);
  return { page, limit, offset: (page - 1) * limit };
};

const paginated = ({ data, total, page, limit }) => ({
  data,
  total,
  current_page: page,
  per_page: limit,
  last_page: Math.ceil(total / limit),
});

module.exports = { parsePagination, paginated };
