const ALLOWED_SORT = ["name", "category", "status", "createdAt"];

function parseDateOnly(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value.trim())) {
    return null;
  }
  const clean = value.trim();
  const d = new Date(`${clean}T00:00:00Z`);
  return !isNaN(d.getTime()) && d.toISOString().slice(0, 10) === clean
    ? clean
    : null;
}

function parseSearchParams(query) {
  const page = Math.max(parseInt(query.page) || 1, 1);
  const limit = Math.min(Math.max(parseInt(query.limit) || 10, 1), 50);

  const sortBy = ALLOWED_SORT.includes(query.sortBy)
    ? query.sortBy
    : "createdAt";
  const order = query.order === "asc" ? 1 : -1;

  const toArray = (v) =>
    v
      ? String(v)
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean)
      : [];

  return {
    q: (query.q || "").trim(),
    categories: toArray(query.category),
    statuses: toArray(query.status),
    availableFrom: parseDateOnly(query.availableFrom),
    availableTo: parseDateOnly(query.availableTo),
    page,
    limit,
    sortBy,
    order,
  };
}

module.exports = { parseSearchParams };
