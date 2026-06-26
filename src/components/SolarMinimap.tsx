import { motion } from 'motion/react';
import { Compass } from 'lucide-react';
import { Planet } from '../types';
import { SOLAR_SYSTEM_PLANETS } from '../data/planets';

interface SolarMinimapProps {
  currentPlanet: Planet;
  onPlanetSelect: (planet: Planet) => void;
  isWarping: boolean;
}

export default function SolarMinimap({ currentPlanet, onPlanetSelect, isWarping }: SolarMinimapProps) {
  // Simple orbital radius mapping for beautiful visualization in the SVG map
  const getOrbitRadius = (id: string) => {
    switch (id) {
      case 'mercury': return 35;
      case 'venus': return 50;
      case 'earth': return 65;
      case 'mars': return 80;
      case 'jupiter': return 100;
      case 'saturn': return 120;
      case 'uranus': return 135;
      case 'neptune': return 150;
      default: return 75;
    }
  };

  const currentOrbitRadius = getOrbitRadius(currentPlanet.id);

  return (
    <div className="space-y-4 pt-2">
      {/* Radar Coordinate grid and Solar Orbits */}
      <div className="relative aspect-square w-full bg-black/40 rounded-2xl border border-white/[0.08] flex items-center justify-center overflow-hidden shadow-2xl">
        
        {/* Soft rotary sweep line - slow, ambient, and elegant */}
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 8, repeat: Infinity, ease: 'linear' }}
          className="absolute inset-0 border-r border-white/[0.03] origin-center pointer-events-none z-10"
          style={{
            background: 'linear-gradient(to left, rgba(255, 255, 255, 0.02) 0%, transparent 10%)'
          }}
        />

        {/* Fine, subtle guidelines */}
        <div className="absolute inset-0 pointer-events-none opacity-[0.04] flex items-center justify-center">
          <div className="w-full h-[0.5px] bg-white" />
          <div className="h-full w-[0.5px] bg-white absolute" />
          <div className="w-5/6 h-5/6 border border-white rounded-full" />
          <div className="w-4/6 h-4/6 border border-white rounded-full" />
          <div className="w-2/6 h-2/6 border border-white rounded-full" />
        </div>

        {/* Map SVG */}
        <svg viewBox="0 0 320 320" className="w-full h-full relative z-20">
          {/* Central Sun */}
          <circle cx="160" cy="160" r="8" className="fill-white/90" />
          <motion.circle
            cx="160"
            cy="160"
            r="14"
            className="stroke-white/20 fill-transparent stroke-[0.5px]"
            animate={{ scale: [1, 1.15, 1] }}
            transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
          />

          {/* Orbits & Planet Dots */}
          {SOLAR_SYSTEM_PLANETS.map((planet) => {
            const radius = getOrbitRadius(planet.id);
            const isCurrent = planet.id === currentPlanet.id;
            
            // Calculate an arbitrary static angle around orbit to place planet marker
            const hashId = planet.id.charCodeAt(0) + planet.id.charCodeAt(1);
            const angleRad = (hashId % 360) * (Math.PI / 180);
            const cx = 160 + radius * Math.cos(angleRad);
            const cy = 160 + radius * Math.sin(angleRad);

            return (
              <g key={planet.id}>
                {/* Orbit path circle */}
                <circle
                  cx="160"
                  cy="160"
                  r={radius}
                  className={`fill-none stroke-[0.5px] cursor-pointer transition-all ${
                    isCurrent 
                      ? 'stroke-white/50 stroke-[1px]' 
                      : 'stroke-white/[0.08] hover:stroke-white/30'
                  }`}
                  onClick={() => !isWarping && onPlanetSelect(planet)}
                />

                {/* Planet Dot */}
                <circle
                  cx={cx}
                  cy={cy}
                  r={isCurrent ? 3.5 : 2}
                  className="cursor-pointer transition-transform duration-300 hover:scale-150"
                  style={{
                    fill: `rgb(${planet.baseColor[0] * 255}, ${planet.baseColor[1] * 255}, ${planet.baseColor[2] * 255})`,
                  }}
                  onClick={() => !isWarping && onPlanetSelect(planet)}
                />
              </g>
            );
          })}

          {/* Ship position (Traveler Indicator) on the current orbit line */}
          {(() => {
            const hashId = currentPlanet.id.charCodeAt(0) + currentPlanet.id.charCodeAt(1);
            const angleRad = (hashId % 360) * (Math.PI / 180) + 0.35; // Offset ship slightly from the planet dot
            const cx = 160 + currentOrbitRadius * Math.cos(angleRad);
            const cy = 160 + currentOrbitRadius * Math.sin(angleRad);

            return (
              <g>
                {/* Visual Warp path lines if warping */}
                {isWarping && (
                  <motion.line
                    x1="160"
                    y1="160"
                    x2={cx}
                    y2={cy}
                    className="stroke-white/40 stroke-[0.5px] stroke-dasharray"
                    initial={{ strokeDashoffset: 100 }}
                    animate={{ strokeDashoffset: 0 }}
                    transition={{ duration: 1.2, repeat: Infinity, ease: 'linear' }}
                    style={{ strokeDasharray: '3 3' }}
                  />
                )}

                {/* Ring highlight on active ship */}
                <circle
                  cx={cx}
                  cy={cy}
                  r="7"
                  className="stroke-white/30 fill-transparent stroke-[0.5px] animate-pulse"
                />

                {/* Spaceship pointer */}
                <polygon
                  points={`${cx},${cy - 4} ${cx - 3},${cy + 3} ${cx + 3},${cy + 3}`}
                  className="fill-white stroke-none"
                  transform={`rotate(${(hashId % 360) + 90}, ${cx}, ${cy})`}
                />
              </g>
            );
          })()}
        </svg>

        {/* Minimalist labels */}
        <div className="absolute top-3 left-3 flex items-center gap-1.5 bg-white/5 px-2 py-0.5 rounded-full border border-white/5 font-sans text-[7.5px] text-white/50 tracking-wider">
          <Compass className="w-2.5 h-2.5 text-white/40" />
          <span>ORBIT MAP</span>
        </div>
      </div>

      {/* Select planet dropdown as a quick navigator */}
      <div className="space-y-1.5">
        <label className="text-[8px] font-sans uppercase tracking-[0.15em] text-white/40 font-semibold block">Select Destination</label>
        <div className="grid grid-cols-2 gap-2">
          {SOLAR_SYSTEM_PLANETS.map((planet) => {
            const isCurrent = planet.id === currentPlanet.id;
            return (
              <button
                key={planet.id}
                disabled={isWarping}
                onClick={() => onPlanetSelect(planet)}
                className={`py-2 px-2.5 rounded-xl font-sans text-[10px] uppercase tracking-wider text-left transition-all border flex items-center gap-2 ${
                  isCurrent
                    ? 'bg-white/20 text-white border-white/40 backdrop-blur-md shadow-[0_0_20px_rgba(255,255,255,0.1)] font-medium'
                    : 'bg-white/5 text-white/60 border-white/5 hover:border-white/10 hover:bg-white/10'
                } disabled:opacity-40 cursor-pointer`}
              >
                <span 
                  className="w-2 h-2 rounded-full inline-block shrink-0"
                  style={{
                    backgroundColor: `rgb(${planet.baseColor[0] * 255}, ${planet.baseColor[1] * 255}, ${planet.baseColor[2] * 255})`
                  }}
                />
                <span className="truncate">{planet.name}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
