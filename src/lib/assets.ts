export function assetUrl(relativePath: string): string {
  const base = import.meta.env.BASE_URL || '/';
  const normalizedBase = base.endsWith('/') ? base : `${base}/`;
  const cleanPath = relativePath.replace(/^\/+/, '');
  return `${normalizedBase}${cleanPath}`;
}

export const HOSPITAL_LOGO_URL = assetUrl('assets/aistudio/logobrh1_198af7fc.png');
export const HERO_HIGHWAY_IMAGE_URL = assetUrl('src/assets/images/thai_newyear_highway_dusk_1798427101136.jpg');
