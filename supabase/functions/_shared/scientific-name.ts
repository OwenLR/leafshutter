// Keeps only "genus species" so author citations and subspecies never split the cache.
export function normalizeScientificName(name: string): string {
  const words = name.trim().split(/\s+/);
  
  // The hybrid sign "×" would otherwise take one of the two word slots.
  const withoutHybridSign = words.filter((word) => word !== "×");
  const genusAndSpecies = withoutHybridSign.slice(0, 2);
  return genusAndSpecies.join(" ").toLowerCase();
}