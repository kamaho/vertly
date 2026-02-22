/**
 * Demo/placeholder images for utleie-eiendommer.
 * Bruker Lorem Picsum (picsum.photos) – gratis, ingen API-nøkkel.
 * Seed gir stabil bilde-URL per eiendom slik at demo ser konsekvent ut.
 */

const PICSUM_BASE = 'https://picsum.photos'

/**
 * Returnerer en stabil demo-bilde-URL for en gitt seed (f.eks. property id eller type).
 * Samme seed gir alltid samme bilde – nyttig for demo og testing.
 */
export function getDemoImageUrl(
  seed: string,
  width: number = 400,
  height: number = 300
): string {
  const safe = encodeURIComponent(seed)
  return `${PICSUM_BASE}/seed/${safe}/${width}/${height}`
}

/**
 * Forhåndsdefinerte demo-URL-er per eiendomstype, slik at leilighet/hus/hytte
 * får passende placeholder-bilder i demo-modus.
 */
export const DEMO_IMAGE_SEEDS: Record<string, string> = {
  'prop-1': 'vertly-apartment-oslo',
  'prop-2': 'vertly-cabin-hemsedal',
  'prop-3': 'vertly-house-bergen',
}

/**
 * Henter demo photo_url for en eiendom (for bruk i demo-data).
 * Returnerer null hvis eiendommen ikke har en definert seed.
 */
export function getDemoPhotoUrl(propertyId: string): string | null {
  const seed = DEMO_IMAGE_SEEDS[propertyId]
  if (!seed) return null
  return getDemoImageUrl(seed)
}
