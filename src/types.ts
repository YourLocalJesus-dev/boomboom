export interface Planet {
  id: string;
  name: string;
  description: string;
  composition: string;
  baseColor: [number, number, number];
  atmColor: [number, number, number];
  hasRings: boolean;
  ringColor?: [number, number, number];
  ringRadiusMin?: number;
  ringRadiusMax?: number;
  sizeMultiplier: number;
  weatherType: string;
  atmosphereDensity: number;
  hasClouds: boolean;
  cloudSpeed: number;
  rotationSpeed: number;
  detailScale: number;
  factoids: string[];
}

export interface CockpitState {
  shields: number;
  fuel: number;
  isWarping: boolean;
  speedMultiplier: number;
  shipTemperature: number;
  engineOutput: number;
  autoPilot: boolean;
  hullIntegrity: number;
}

export interface WeatherControls {
  stormIntensity: number; // 0.0 to 1.0
  solarWind: number;      // 0.0 to 1.0
  cloudDensity: number;   // 0.0 to 1.0
  auroraIntensity: number;// 0.0 to 1.0
}

export interface ViewpointControls {
  pitch: number;
  yaw: number;
  zoom: number;
  proximity: number; // Camera distance
  rotationSpeed: number;
}
