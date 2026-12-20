export type AppId =
  | 'about'
  | 'projects'
  | 'experience'
  | 'skills'
  | 'github'
  | 'linkedin'
  | 'photos'
  | 'safari'
  | 'notes'
  | 'contact'
  | 'settings'
  | 'camera';

export type WallpaperId = 'night-sky' | 'titanium-dawn' | 'obsidian';

export interface DuoSettings {
  darkMode: boolean;
  wallpaper: WallpaperId;
  useLiveClock: boolean;
  reflectionIntensity: number; // 0 to 1
  soundEffects: boolean;
}

export interface DeviceSystemState {
  isPoweredOn: boolean;
  isBooting: boolean;
  isAsleep: boolean;
  isLocked: boolean;
  volume: number; // 0 to 100
  brightness: number; // 20 to 100
  silentMode: boolean;
  wifiEnabled: boolean;
  bluetoothEnabled: boolean;
  airplaneMode: boolean;
  flashlightOn: boolean;
  isPlayingAudio: boolean;
}

export interface ProjectItem {
  id: string;
  title: string;
  subtitle: string;
  category: 'Systems' | 'Interfaces' | 'Hardware';
  year: string;
  role: string;
  summary: string;
  architecture: string;
  impactMetrics: { label: string; value: string }[];
  stack: string[];
  image?: string;
  accentColor: string;
  repoUrl: string;
  demoType: 'waveform' | 'shader' | 'consensus' | 'typography' | 'telemetry';
}

export interface ExperienceItem {
  id: string;
  company: string;
  role: string;
  period: string;
  location: string;
  summary: string;
  highlights: string[];
  technologies: string[];
}

export interface SkillGroup {
  id: string;
  title: string;
  description: string;
  skills: {
    name: string;
    years: number;
    shippedCount: number;
    context: string;
    usedIn: string[];
  }[];
}

export interface NoteItem {
  id: string;
  title: string;
  folder: string;
  updatedAt: string;
  content: string;
}

export interface PhotoItem {
  id: string;
  title: string;
  album: 'Architecture' | 'Travel' | 'Hardware' | 'Studio';
  date: string;
  location: string;
  camera: string;
  lens: string;
  settings: string;
  image: string;
}

export interface SafariBookmark {
  id: string;
  title: string;
  url: string;
  subtitle: string;
  readTime: string;
  published: string;
  sections: { heading: string; body: string }[];
}

export interface LockNotification {
  id: string;
  appId: AppId;
  appName: string;
  title: string;
  body: string;
  time: string;
}
