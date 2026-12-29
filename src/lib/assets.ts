export function assetUrl(relativePath: string): string {
  const base = import.meta.env.BASE_URL || '/';
  const normalizedBase = base.endsWith('/') ? base : `${base}/`;
  const cleanPath = relativePath.replace(/^\/+/, '');
  return `${normalizedBase}${cleanPath}`;
}

export const HOSPITAL_LOGO_URL = assetUrl('assets/aistudio/logobrh1_198af7fc.png');
export const HERO_HIGHWAY_IMAGE_URL = assetUrl('src/assets/images/thai_newyear_highway_dusk_1798427101136.jpg');
export const RISK_DRINK_DRIVE_ICON_URL = assetUrl('assets/aistudio/Navy_wine_bottle_and_glass_icon_15bfbb38.png');
export const RISK_NO_HELMET_ICON_URL = assetUrl('assets/aistudio/Navy-orange_motorcycle_helmet_icon_85f39f9a.png');
export const RISK_NO_SEATBELT_ICON_URL = assetUrl('assets/aistudio/Three-Point_Seatbelt_Safety_Icon_b33d1aa6.png');
