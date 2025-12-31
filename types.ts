export enum AspectRatio {
  RATIO_9_16 = "9:16",
  RATIO_16_9 = "16:9",
}

export enum LightingType {
  NATURAL = "Ánh sáng tự nhiên (Natural Light)",
  STUDIO = "Ánh sáng Studio (Studio Lighting)",
}

export interface GenerationConfig {
  modelImage: File | null;
  garmentImage: File | null;
  customBackgroundImage: File | null; // New field for user-provided background image
  aspectRatio: AspectRatio;
  lighting: LightingType;
  background: string;
  customPrompt: string;
  pose: string; // New field for pose description
}

export interface LookbookItem {
  image: File | null;
  description: string;
}

export type LookbookMode = 'flatlay' | 'model' | 'mannequin';

export interface LookbookConfig {
  top: LookbookItem;        // Áo
  bottom: LookbookItem;     // Quần/Chân váy
  fullBody: LookbookItem;   // Váy/Đồ bộ
  shoes: LookbookItem;      // Giày
  bag: LookbookItem;        // Túi xách
  accessory: LookbookItem;  // Phụ kiện
  logo: LookbookItem;       // Logo thương hiệu
  aspectRatio: AspectRatio;
  mode: LookbookMode;       // Presentation mode
  customPrompt?: string;    // User defined prompt for model/scene
  modelReferenceImage?: File | null; // Optional reference image for the model
}

export interface BackgroundOption {
  id: string;
  label: string;
  promptValue: string;
}