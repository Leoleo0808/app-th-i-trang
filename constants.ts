import { BackgroundOption, LightingType, AspectRatio } from './types';

export const BACKGROUND_OPTIONS: BackgroundOption[] = [
  { id: 'white_bg', label: '⚪ Tách nền (Nền trắng)', promptValue: 'pure white background, isolated, product photography style, clean studio look, high key' },
  { id: 'shop', label: 'Shop thời trang', promptValue: 'inside a high-end fashion boutique shop with clothes racks in background' },
  { id: 'korean_studio', label: 'Studio Hàn Quốc', promptValue: 'clean minimalist Korean style photography studio, white or pastel tones' },
  { id: 'park', label: 'Công viên', promptValue: 'sunny outdoor park with green trees and grass' },
  { id: 'spa', label: 'Spa', promptValue: 'relaxing luxury spa environment with bamboo and warm lighting' },
  { id: 'cafe', label: 'Quán Cafe', promptValue: 'cozy aesthetic coffee shop with wooden furniture' },
  { id: 'mall', label: 'Trung tâm thương mại', promptValue: 'modern luxury shopping mall corridor' },
  { id: 'school', label: 'Trường học', promptValue: 'university campus or classroom setting' },
  { id: 'walking_street', label: 'Phố đi bộ', promptValue: 'bustling city walking street with bokeh lights' },
  { id: 'kitchen', label: 'Bếp sang trọng', promptValue: 'luxury modern marble kitchen' },
  { id: 'living_room', label: 'Phòng khách hiện đại', promptValue: 'modern interior design living room with sofa' },
  { id: 'bathroom', label: 'Phòng tắm sang trọng', promptValue: 'luxury marble bathroom with mirrors' },
  { id: 'bedroom', label: 'Phòng ngủ', promptValue: 'cozy modern bedroom' },
  { id: 'wedding', label: 'Lễ cưới', promptValue: 'beautiful wedding venue with floral decorations' },
  { id: 'party', label: 'Bữa tiệc', promptValue: 'glamorous evening party atmosphere' },
  { id: 'luxury_store', label: 'Cửa hàng sang trọng', promptValue: 'luxury brand flagship store interior' },
  { id: 'luxury_car', label: 'Xe ô tô sang trọng', promptValue: 'sitting inside or standing near a luxury car' },
  { id: 'hotel', label: 'Khách sạn 5 sao', promptValue: '5-star hotel lobby or suite' },
  { id: 'pool', label: 'Hồ bơi', promptValue: 'luxury resort swimming pool side' },
  { id: 'garden', label: 'Vườn biệt thự', promptValue: 'lush luxury villa garden' },
];

export const ASPECT_RATIOS = [
  { value: AspectRatio.RATIO_9_16, label: '9:16 (Story)' },
  { value: AspectRatio.RATIO_16_9, label: '16:9 (Ngang)' },
];

export const LIGHTING_OPTIONS = [
  { value: LightingType.NATURAL, label: 'Ánh sáng tự nhiên' },
  { value: LightingType.STUDIO, label: 'Ánh sáng Studio' },
];

export const POSE_OPTIONS = [
  { id: 'standing', label: '🧍 Đứng thẳng', value: 'standing straight, confident pose, looking at camera' },
  { id: 'walking', label: '🚶 Đang đi', value: 'walking forward, dynamic movement, street style snapshot' },
  { id: 'sitting', label: '🪑 Ngồi', value: 'sitting elegantly on a chair or surface, relaxed posture' },
  { id: 'fashion', label: '💃 Fashion', value: 'high fashion editorial pose, artistic angle, hand on hip' },
  { id: 'side', label: '↔️ Góc nghiêng', value: 'side profile view, highlighting the silhouette' },
  { id: 'back', label: '🔙 Xoay lưng', value: 'view from behind, back turned to camera, showing back details' },
];