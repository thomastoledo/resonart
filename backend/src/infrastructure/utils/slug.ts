const slugify = (value: string) =>
  value
    .normalize("NFKD")
    .replace(/[^\w\s-]/g, "")
    .trim()
    .toLowerCase()
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");

export const buildSlugCandidates = (seed: string) => {
  const base = slugify(seed) || "atelier";
  return [base, `${base}-studio`, `${base}-${Math.random().toString(36).slice(2, 8)}`];
};
