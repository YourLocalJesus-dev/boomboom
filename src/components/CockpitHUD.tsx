import { motion } from 'motion/react';
import { Shield, Zap, Compass, Activity, Thermometer } from 'lucide-react';
import { Planet, CockpitState, ViewpointControls, WeatherControls } from '../types';

interface CockpitHUDProps {
  currentPlanet: Planet;
  cockpitState: CockpitState;
  viewpoint: ViewpointControls;
  weather: WeatherControls;
  onHomeToggle: () => void;
  onAutoPilotToggle: () => void;
}

export default function CockpitHUD({
  currentPlanet,
  cockpitState,
  viewpoint,
  weather,
  onHomeToggle,
  onAutoPilotToggle,
}: CockpitHUDProps) {
  const isStorming = weather.stormIntensity > 0.6;
  
  return (
    <div className="absolute inset-0 pointer-events-none z-10 select-none">
      {/* Soft, beautiful ambient warp bloom */}
      {cockpitState.isWarping && (
        <motion.div
          animate={{ opacity: [0.2, 0.5, 0.2] }}
          transition={{ duration: 1.2, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute inset-0 bg-radial from-white/[0.02] via-cyan-500/[0.02] to-cyan-500/[0.1] border-[4px] border-cyan-500/20"
        />
      )}

      {/* Pristine, minimalist outer border framing */}
      <div className="absolute inset-6 border border-white/[0.04] rounded-2xl pointer-events-none" />

      {/* Top HUD bar with high-end glass cards */}
      <div className="absolute top-10 left-10 right-10 flex justify-between items-start pointer-events-auto">
        
        {/* Left Stats: Deflector & Energy Status */}
        <motion.div 
          initial={{ y: -15, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.6 }}
          className="flex flex-col gap-3.5 p-5 bg-white/[0.01] backdrop-blur-md rounded-2xl border border-white/10 shadow-[0_8px_32px_0_rgba(0,0,0,0.5)] w-56"
        >
          <div className="flex items-center gap-2 text-white/90">
            <Activity className="w-4 h-4 text-white/50" />
            <span className="font-sans text-[10px] tracking-[0.25em] font-semibold uppercase text-white/60">SYSTEM TELEMETRY</span>
          </div>

          <div className="h-[1px] bg-white/10" />

          {/* Shields State */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-[9px] font-sans text-white/60 tracking-wider font-semibold">
              <span className="flex items-center gap-1"><Shield className="w-3 h-3 text-white/40" /> Deflector Shields</span>
              <span className="text-white/80">{cockpitState.shields.toFixed(0)}%</span>
            </div>
            <div className="w-full h-[3px] bg-white/10 rounded-full overflow-hidden">
              <motion.div 
                animate={{ width: `${cockpitState.shields}%` }}
                className="h-full bg-white/60"
              />
            </div>
          </div>

          {/* Hypercharge / Fuel State */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-[9px] font-sans text-white/60 tracking-wider font-semibold">
              <span className="flex items-center gap-1"><Zap className="w-3 h-3 text-white/40" /> Core Reactor</span>
              <span className="text-white/80">{cockpitState.fuel.toFixed(0)}%</span>
            </div>
            <div className="w-full h-[3px] bg-white/10 rounded-full overflow-hidden">
              <motion.div 
                animate={{ width: `${cockpitState.fuel}%` }}
                className="h-full bg-white/60"
              />
            </div>
          </div>

          {/* Core Temperature */}
          <div className="flex items-center justify-between text-[8.5px] font-sans">
            <span className="text-white/40 flex items-center gap-1.5">
              <Thermometer className="w-3 h-3 text-white/30" /> Core Heat
            </span>
            <span className="font-semibold text-white/80">
              {cockpitState.shipTemperature.toFixed(1)}°C
            </span>
          </div>
        </motion.div>

        {/* Right Info: Navigation Feed */}
        <motion.div 
          initial={{ y: -15, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="flex flex-col gap-3.5 p-5 bg-white/[0.01] backdrop-blur-md rounded-2xl border border-white/10 shadow-[0_8px_32px_0_rgba(0,0,0,0.5)] w-60 text-right"
        >
          <div className="flex items-center gap-2 justify-end text-white/90">
            <span className="font-sans text-[10px] tracking-[0.25em] font-semibold uppercase text-white/60">ORBITAL FEED</span>
            <Compass className="w-4 h-4 text-white/50 animate-spin" style={{ animationDuration: cockpitState.isWarping ? '0.5s' : '15s' }} />
          </div>

          <div className="h-[1px] bg-white/10" />

          <div className="space-y-0.5">
            <span className="text-white/40 text-[8px] uppercase tracking-wider block font-semibold">Target Lock</span>
            <span className="text-white text-[12px] font-semibold tracking-wide uppercase">{currentPlanet.name}</span>
          </div>

          <div className="space-y-0.5">
            <span className="text-white/40 text-[8px] uppercase tracking-wider block font-semibold">Orbital Velocity</span>
            <span className="text-white/80 font-semibold text-[10px]">{(viewpoint.rotationSpeed * 50000).toFixed(0)} KM/H</span>
          </div>

          <div className="space-y-0.5">
            <span className="text-white/40 text-[8px] uppercase tracking-wider block font-semibold">Field State</span>
            <span className="text-white/80 text-[10px] font-semibold">
              {isStorming ? 'High Turbulence Detected' : 'Nominal Stability'}
            </span>
          </div>

          {/* Autopilot and Warp controls */}
          <div className="flex gap-2 mt-2 justify-end">
            <button
              onClick={onAutoPilotToggle}
              className={`px-3 py-1.5 rounded border font-sans text-[8px] font-semibold tracking-[0.15em] uppercase transition-all duration-350 cursor-pointer ${
                cockpitState.autoPilot 
                  ? 'bg-white/20 text-white border-white/40 shadow-[0_0_15px_rgba(255,255,255,0.1)]' 
                  : 'bg-white/5 border-white/10 text-white/50 hover:bg-white/10 hover:text-white/80'
              }`}
            >
              Autopilot: {cockpitState.autoPilot ? 'ENGAGED' : 'STANDBY'}
            </button>
            <button
              onClick={onHomeToggle}
              className="px-3 py-1.5 rounded border font-sans text-[8px] font-semibold tracking-[0.15em] uppercase transition-all duration-350 cursor-pointer bg-white/5 border-white/10 text-white/50 hover:bg-white/10 hover:text-white/80"
            >
              Return Base
            </button>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
