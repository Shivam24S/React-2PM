const inrFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

export function formatPrice(amount) {
  const numeric = Number(amount);
  if (!Number.isFinite(numeric)) return "₹0";
  return inrFormatter.format(numeric);
}

export function getDifficultyBadgeClass(difficulty = "") {
  const normalized = difficulty.toLowerCase();
  if (normalized === "easy") return "w-badge-easy";
  if (normalized === "moderate") return "w-badge-moderate";
  if (normalized === "challenging") return "w-badge-challenging";
  return "w-badge-glass";
}

export function getInitials(name, email) {
  const source = (name || email || "W").trim();
  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}
