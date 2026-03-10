export interface UserProfile {
  nickname: string;
  gender: 'male' | 'female' | 'non-binary' | 'prefer-not';
  skinTone: SkinTone;
  darkMode: boolean;
}

export type SkinTone = 'fair' | 'light' | 'medium' | 'olive' | 'tan' | 'deep';

export const SKIN_TONE_COLORS: Record<SkinTone, { hex: string; label: string; text: string }> = {
  fair:   { hex: '#f8dcc8', label: 'Fair',   text: '#5c3a2a' },
  light:  { hex: '#f0c8a0', label: 'Light',  text: '#5c3a2a' },
  medium: { hex: '#d4956a', label: 'Medium', text: '#fff' },
  olive:  { hex: '#b07d4a', label: 'Olive',  text: '#fff' },
  tan:    { hex: '#8b5e3c', label: 'Tan',    text: '#fff' },
  deep:   { hex: '#4a2c1a', label: 'Deep',   text: '#fff' },
};

export interface ColorPalette {
  id: string;
  name: string;
  colors: string[];
  saved: boolean;
  source?: 'ai' | 'scan' | 'bluetooth';
  fabricType?: string;
}

export interface WardrobeItem {
  id: string;
  imageUrl: string;
  category: WardrobeCategory;
  dominantColors: string[];
  fabricType?: string;
  name?: string;
  createdAt: string;
}

export type WardrobeCategory = 'tops' | 'bottoms' | 'dresses' | 'jackets' | 'accessories';

export const WARDROBE_CATEGORIES: { key: WardrobeCategory; label: string; emoji: string }[] = [
  { key: 'tops',        label: 'Tops',        emoji: '👕' },
  { key: 'bottoms',     label: 'Bottoms',     emoji: '👖' },
  { key: 'dresses',     label: 'Dresses',     emoji: '👗' },
  { key: 'jackets',     label: 'Jackets',     emoji: '🧥' },
  { key: 'accessories', label: 'Accessories', emoji: '👜' },
];

export interface OutfitPreview {
  id: string;
  bodyImageUrl: string;
  clothingImageUrl: string;
  previewUrl?: string;
  saved: boolean;
  createdAt: string;
}

export interface ScanResult {
  dominantColor: string;
  palette: string[];
  suggestions: string[];
  fabricType?: string;
}

export type Page = 'onboarding' | 'setup' | 'colors' | 'outfit' | 'scanner' | 'bluetooth' | 'wardrobe' | 'settings';
