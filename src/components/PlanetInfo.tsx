import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, Compass, Check, HelpCircle } from 'lucide-react';
import { Planet, WeatherControls } from '../types';

interface PlanetInfoProps {
  planet: Planet;
  weather: WeatherControls;
  sizeMultiplier: number;
  proximity: number;
}

const PRECODED_OBSERVATIONS: Record<string, string[]> = {
  mercury: [
    'Searing daytime extremes reaching over 430°C, contrasting with freezing nights dipping below -180°C.',
    'An incredibly thin exosphere containing trace elements of helium, sodium, and oxygen swept by solar winds.',
    'Heavily cratered basaltic basins enriched with elemental sulfur, carbon, and microscopic graphite crystals.',
    'Active global tectonic contraction forming spectacular mountain cliffs and thrust fault scarps across the crust.',
    'High-density iron interior constituting nearly seventy percent of the total planetary volume.'
  ],
  venus: [
    'Runaway greenhouse effect trapping extreme thermal loads, melting lead at a constant 465°C across the planet.',
    'Crushing carbon-dioxide atmosphere exerting ninety-two times the standard barometric pressure of Earth.',
    'High-altitude opaque cloud layers composed of pure vaporized sulfuric acid swept by super-rotational winds.',
    'Vast volcanic plains covered in solidified basaltic lava flows and towering shield dome structures.',
    'Retrograde axial rotation where the Sun rises in the West once every two hundred and forty-three days.'
  ],
  earth: [
    'Only known celestial body with active hydrological cycles supporting massive open liquid water oceans.',
    'Protective magnetosphere deflecting ionizing cosmic rays, driven by a dynamo liquid iron core.',
    'Dynamic atmospheric composition consisting of seventy-eight percent nitrogen and twenty-one percent oxygen.',
    'Active plate tectonics constantly reshaping continental crusts, mountain ridges, and deep-sea trenches.',
    'Home to a vibrant biosphere of diverse self-replicating carbon life and complex planetary ecosystems.'
  ],
  mars: [
    'Barren iron-oxide dust deserts giving the surface its signature crimson hue and cold oxidized soil.',
    'Extremely thin atmosphere consisting mainly of carbon dioxide with localized high-altitude water-ice clouds.',
    'Home to Olympus Mons, a dormant shield volcano stretching three times the height of Mount Everest.',
    'Deep polar ice caps composed of layered frozen carbon dioxide and underlying water-ice sheets.',
    'Grand canyon systems like Valles Marineris carving thousands of kilometers across the planetary equator.'
  ],
  jupiter: [
    'Colossal gas giant comprising more mass than all other solar system planets combined.',
    'Swirling atmospheric bands driven by supercyclonic jet streams and massive storm vortex systems.',
    'The Great Red Spot, a colossal high-pressure anticyclonic storm active for over three centuries.',
    'Massive liquid metallic hydrogen mantle generating an immensely powerful planetary magnetic field.',
    'Host to a massive family of diverse moons, including the icy oceanic shell of Europa.'
  ],
  saturn: [
    'Spectacular, expansive ring system consisting of billions of water-ice particles and silicates.',
    'Extremely low bulk density, making the giant lighter than water if placed in a cosmic basin.',
    'Hexagonal wave jet streams perpetually circulating the north geographic polar region.',
    'Deep atmospheric columns transitioning into highly pressurized metallic hydrogen oceans at the core.',
    'Titan, its largest moon, featuring a dense nitrogen atmosphere and liquid methane lakes.'
  ],
  uranus: [
    'Unique ninety-eight degree axial tilt causing the ice giant to roll sideways along its orbital plane.',
    'Freezing atmospheric envelope rich in methane, water, and ammonia ices giving a pale cyan hue.',
    'Highly dynamic magnetic field misaligned and offset significantly from the center of rotation.',
    'Complex system of narrow, dark rings and numerous small icy moons orbiting its tilted equator.',
    'Extreme planetary weather producing diamond rain crystallization deep within its mantle layers.'
  ],
  neptune: [
    'Deep cobalt-blue atmosphere driven by supersonic storm winds reaching up to two thousand kilometers per hour.',
    'Active methane clouds and cold volcanic geysers erupting liquid nitrogen on Triton.',
    'Severe internal thermal source radiating significantly more energy than it absorbs from the distant Sun.',
    'Misaligned magnetic field experiencing wild, asymmetric shifts during the short rotation cycle.',
    'Thick slushy mantle of high-pressure water, ammonia, and methane ices surrounding a rocky core.'
  ]
};

export default function PlanetInfo({ planet, weather, sizeMultiplier, proximity }: PlanetInfoProps) {
  const [showAnalysis, setShowAnalysis] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  // Reset show analysis when the current planet changes
  useState(() => {
    setShowAnalysis(false);
  });

  const calculatedGravity = (sizeMultiplier * planet.sizeMultiplier * 0.98).toFixed(2);
  const observations = PRECODED_OBSERVATIONS[planet.id] || [];

  const triggerAnalysis = () => {
    setIsAnalyzing(true);
    setShowAnalysis(false);
    setTimeout(() => {
      setIsAnalyzing(false);
      setShowAnalysis(true);
    }, 1000); 
  };

  return (
    <div className="space-y-6 pt-2">
      <div className="space-y-2">
        <h3 className="font-sans text-[10px] uppercase tracking-[0.25em] text-white/40 font-semibold">
          PLANETARY INTELLIGENCE
        </h3>
        <p className="text-white/70 text-[11px] leading-relaxed font-sans tracking-wide">
          {planet.description}
        </p>
      </div>

      <div className="h-[1px] bg-white/10" />

      {/* Grid Telemetry Readouts - Clean, soft obsidian container styling */}
      <div className="grid grid-cols-2 gap-3 text-[10px] font-sans">
        <div className="bg-white/[0.03] p-3 rounded-xl border border-white/[0.06] transition-all hover:bg-white/[0.05]">
          <span className="text-white/30 block text-[8px] uppercase tracking-wider mb-1">Composition</span>
          <span className="text-white/90 block leading-snug">{planet.composition}</span>
        </div>
        <div className="bg-white/[0.03] p-3 rounded-xl border border-white/[0.06] transition-all hover:bg-white/[0.05]">
          <span className="text-white/30 block text-[8px] uppercase tracking-wider mb-1">Relative Gravity</span>
          <span className="text-white/90 block leading-snug">{calculatedGravity} G</span>
        </div>
        <div className="bg-white/[0.03] p-3 rounded-xl border border-white/[0.06] transition-all hover:bg-white/[0.05]">
          <span className="text-white/30 block text-[8px] uppercase tracking-wider mb-1">Atmospheric Pressure</span>
          <span className="text-white/90 block leading-snug">{planet.atmosphereDensity.toFixed(2)} bars</span>
        </div>
        <div className="bg-white/[0.03] p-3 rounded-xl border border-white/[0.06] transition-all hover:bg-white/[0.05]">
          <span className="text-white/30 block text-[8px] uppercase tracking-wider mb-1">Climate State</span>
          <span className="text-white/90 block leading-snug">{planet.weatherType}</span>
        </div>
      </div>

      <div className="h-[1px] bg-white/10" />

      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <span className="text-[8px] font-sans uppercase tracking-[0.2em] text-white/40 font-semibold">
            TELEMETRY ANALYSIS
          </span>
          <span className="text-[8px] font-sans px-2.5 py-0.5 bg-white/5 border border-white/10 text-white/60 rounded-full flex items-center gap-1">
            <Compass className="w-3 h-3 text-white/50" /> SENSOR-GRID
          </span>
        </div>

        {!showAnalysis && !isAnalyzing && (
          <button
            onClick={triggerAnalysis}
            className="w-full py-3 bg-white text-black font-sans text-[10px] font-bold tracking-[0.18em] rounded-xl hover:bg-neutral-200 transition-all cursor-pointer shadow-[0_4px_20px_rgba(255,255,255,0.05)] active:scale-98 uppercase"
          >
            Retrieve Planetary Spectrum
          </button>
        )}

        {isAnalyzing && (
          <div className="py-4 bg-white/[0.02] rounded-xl border border-white/5 flex flex-col items-center justify-center gap-2">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
              className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full"
            />
            <span className="font-sans text-[8px] tracking-widest text-white/40 uppercase">Downloading telemetry...</span>
          </div>
        )}

        <AnimatePresence>
          {showAnalysis && !isAnalyzing && (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              className="bg-white/[0.02] border border-white/[0.08] rounded-2xl p-4 space-y-4 relative overflow-hidden shadow-xl"
            >
              <div className="flex items-center justify-between">
                <span className="text-[8px] font-sans uppercase tracking-[0.15em] text-white/50 font-bold flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-white/60" /> Core Spectral Readings
                </span>
                <span className="text-[7.5px] font-sans text-white/40 bg-white/5 border border-white/10 px-2 py-0.5 rounded-full uppercase tracking-wider">
                  VERIFIED DECK RECORD
                </span>
              </div>

              {/* Pristine, clean 5-line list */}
              <div className="space-y-3">
                {observations.map((obs, idx) => (
                  <motion.div
                    key={idx}
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.1 }}
                    className="flex items-start gap-2.5"
                  >
                    <div className="w-4 h-4 rounded-full bg-white/5 border border-white/10 flex items-center justify-center shrink-0 mt-0.5">
                      <span className="text-[8px] font-sans font-bold text-white/60">{idx + 1}</span>
                    </div>
                    <p className="text-white/80 font-sans text-[10.5px] leading-relaxed tracking-wide">
                      {obs}
                    </p>
                  </motion.div>
                ))}
              </div>

              <div className="pt-2 border-t border-white/5 flex justify-between items-center">
                <span className="text-[8px] font-sans text-white/30 uppercase tracking-widest">
                  System state stable
                </span>
                <button
                  onClick={triggerAnalysis}
                  className="text-[8.5px] font-sans text-white/50 hover:text-white transition-colors uppercase tracking-wider"
                >
                  Refresh scan
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
