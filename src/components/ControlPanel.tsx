import { RotateCcw, Sliders, Wind, Eye } from 'lucide-react';
import { Planet, WeatherControls, ViewpointControls } from '../types';

interface ControlPanelProps {
  planet: Planet;
  sizeMultiplier: number;
  onSizeChange: (val: number) => void;
  weather: WeatherControls;
  onWeatherChange: (val: Partial<WeatherControls>) => void;
  viewpoint: ViewpointControls;
  onViewpointChange: (val: Partial<ViewpointControls>) => void;
  onResetControls: () => void;
}

export default function ControlPanel({
  planet,
  sizeMultiplier,
  onSizeChange,
  weather,
  onWeatherChange,
  viewpoint,
  onViewpointChange,
  onResetControls,
}: ControlPanelProps) {
  return (
    <div className="space-y-6 pt-2">
      {/* 1. Planet Scale Controls */}
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <span className="text-[10px] font-sans uppercase tracking-[0.2em] text-white/40 font-semibold flex items-center gap-2">
            PLANETARY SCALE
          </span>
          <button
            onClick={onResetControls}
            className="text-[9px] font-sans uppercase tracking-widest text-white/60 hover:text-white transition-colors flex items-center gap-1 bg-white/5 border border-white/10 hover:border-white/20 px-2.5 py-1 rounded-md cursor-pointer shadow-sm"
          >
            <RotateCcw className="w-3 h-3" /> Reset
          </button>
        </div>

        {/* Planet scale slider */}
        <div className="space-y-2">
          <div className="flex justify-between text-[10px] font-sans tracking-wide">
            <span className="text-white/60">Base Mass</span>
            <span className="text-white/90">{(sizeMultiplier * planet.sizeMultiplier).toFixed(2)}x Earth</span>
          </div>
          <input
            type="range"
            min="0.2"
            max="3.0"
            step="0.01"
            value={sizeMultiplier}
            onChange={(e) => onSizeChange(parseFloat(e.target.value))}
            className="w-full h-1 bg-white/20 rounded-full appearance-none cursor-pointer accent-white focus:outline-none"
          />
          <div className="flex justify-between text-[8px] font-sans text-white/30 uppercase tracking-widest font-semibold">
            <span>Dwarf</span>
            <span>Supergiant</span>
          </div>
        </div>
      </div>

      <div className="h-[1px] bg-white/10" />

      {/* 2. Weather & Storm Controls */}
      <div className="space-y-4">
        <span className="text-[10px] font-sans uppercase tracking-[0.2em] text-white/40 font-semibold flex items-center gap-2">
          ATMOSPHERIC MODIFIERS
        </span>

        {/* Storm Intensity */}
        <div className="space-y-2">
          <div className="flex justify-between text-[10px] font-sans tracking-wide">
            <span className="text-white/60">Storm Intensity</span>
            <span className="text-white/90">
              {(weather.stormIntensity * 100).toFixed(0)}%
            </span>
          </div>
          <input
            type="range"
            min="0.0"
            max="1.0"
            step="0.01"
            value={weather.stormIntensity}
            onChange={(e) => onWeatherChange({ stormIntensity: parseFloat(e.target.value) })}
            className="w-full h-1 bg-white/20 rounded-full appearance-none cursor-pointer accent-white focus:outline-none"
          />
        </div>

        {/* Solar Wind */}
        <div className="space-y-2">
          <div className="flex justify-between text-[10px] font-sans tracking-wide">
            <span className="text-white/60">Solar Winds</span>
            <span className="text-white/90">{(weather.solarWind * 100).toFixed(0)}%</span>
          </div>
          <input
            type="range"
            min="0.0"
            max="1.0"
            step="0.01"
            value={weather.solarWind}
            onChange={(e) => onWeatherChange({ solarWind: parseFloat(e.target.value) })}
            className="w-full h-1 bg-white/20 rounded-full appearance-none cursor-pointer accent-white focus:outline-none"
          />
        </div>

        {/* Cloud Density */}
        {planet.hasClouds && (
          <div className="space-y-2">
            <div className="flex justify-between text-[10px] font-sans tracking-wide">
              <span className="text-white/60">Cloud Density</span>
              <span className="text-white/90">{(weather.cloudDensity * 100).toFixed(0)}%</span>
            </div>
            <input
              type="range"
              min="0.0"
              max="1.0"
              step="0.01"
              value={weather.cloudDensity}
              onChange={(e) => onWeatherChange({ cloudDensity: parseFloat(e.target.value) })}
              className="w-full h-1 bg-white/20 rounded-full appearance-none cursor-pointer accent-white focus:outline-none"
            />
          </div>
        )}

        {/* Aurora Intensity */}
        <div className="space-y-2">
          <div className="flex justify-between text-[10px] font-sans tracking-wide">
            <span className="text-white/60">Auroral Activity</span>
            <span className="text-white/90">{(weather.auroraIntensity * 100).toFixed(0)}%</span>
          </div>
          <input
            type="range"
            min="0.0"
            max="1.0"
            step="0.01"
            value={weather.auroraIntensity}
            onChange={(e) => onWeatherChange({ auroraIntensity: parseFloat(e.target.value) })}
            className="w-full h-1 bg-white/20 rounded-full appearance-none cursor-pointer accent-white focus:outline-none"
          />
        </div>
      </div>

      <div className="h-[1px] bg-white/10" />

      {/* 3. Space Viewpoint Controls */}
      <div className="space-y-4">
        <span className="text-[10px] font-sans uppercase tracking-[0.2em] text-white/40 font-semibold flex items-center gap-2">
          OPTICAL SENSORS
        </span>

        {/* Proximity / Distance */}
        <div className="space-y-2">
          <div className="flex justify-between text-[10px] font-sans tracking-wide">
            <span className="text-white/60">Proximity</span>
            <span className="text-white/90">{viewpoint.proximity.toFixed(2)} AU</span>
          </div>
          <input
            type="range"
            min="1.0"
            max="4.5"
            step="0.01"
            value={viewpoint.proximity}
            onChange={(e) => onViewpointChange({ proximity: parseFloat(e.target.value) })}
            className="w-full h-1 bg-white/20 rounded-full appearance-none cursor-pointer accent-white focus:outline-none"
          />
        </div>

        {/* Camera Zoom */}
        <div className="space-y-2">
          <div className="flex justify-between text-[10px] font-sans tracking-wide">
            <span className="text-white/60">Sensor Zoom</span>
            <span className="text-white/90">{viewpoint.zoom.toFixed(2)}x</span>
          </div>
          <input
            type="range"
            min="1.0"
            max="3.0"
            step="0.01"
            value={viewpoint.zoom}
            onChange={(e) => onViewpointChange({ zoom: parseFloat(e.target.value) })}
            className="w-full h-1 bg-white/20 rounded-full appearance-none cursor-pointer accent-white focus:outline-none"
          />
        </div>

        {/* Orbit Speed */}
        <div className="space-y-2">
          <div className="flex justify-between text-[10px] font-sans tracking-wide">
            <span className="text-white/60">Orbital Velocity</span>
            <span className="text-white/90">{viewpoint.rotationSpeed.toFixed(2)}x</span>
          </div>
          <input
            type="range"
            min="0.0"
            max="3.0"
            step="0.01"
            value={viewpoint.rotationSpeed}
            onChange={(e) => onViewpointChange({ rotationSpeed: parseFloat(e.target.value) })}
            className="w-full h-1 bg-white/20 rounded-full appearance-none cursor-pointer accent-white focus:outline-none"
          />
        </div>

        {/* Pitch (Vertical angle) */}
        <div className="space-y-2">
          <div className="flex justify-between text-[10px] font-sans tracking-wide">
            <span className="text-white/60">Vertical Pitch</span>
            <span className="text-white/90">{(viewpoint.pitch * (180 / Math.PI)).toFixed(0)}°</span>
          </div>
          <input
            type="range"
            min={-Math.PI / 3}
            max={Math.PI / 3}
            step="0.01"
            value={viewpoint.pitch}
            onChange={(e) => onViewpointChange({ pitch: parseFloat(e.target.value) })}
            className="w-full h-1 bg-white/20 rounded-full appearance-none cursor-pointer accent-white focus:outline-none"
          />
        </div>

        {/* Yaw (Horizontal angle) */}
        <div className="space-y-2">
          <div className="flex justify-between text-[10px] font-sans tracking-wide">
            <span className="text-white/60">Horizontal Yaw</span>
            <span className="text-white/90">{(viewpoint.yaw * (180 / Math.PI)).toFixed(0)}°</span>
          </div>
          <input
            type="range"
            min={-Math.PI}
            max={Math.PI}
            step="0.01"
            value={viewpoint.yaw}
            onChange={(e) => onViewpointChange({ yaw: parseFloat(e.target.value) })}
            className="w-full h-1 bg-white/20 rounded-full appearance-none cursor-pointer accent-white focus:outline-none"
          />
        </div>
      </div>
    </div>
  );
}
