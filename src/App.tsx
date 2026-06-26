import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Ship, Volume2, VolumeX, Compass, Terminal, Activity, Crosshair } from 'lucide-react';

import { Planet, CockpitState, WeatherControls, ViewpointControls } from './types';
import { SOLAR_SYSTEM_PLANETS } from './data/planets';
import CockpitHUD from './components/CockpitHUD';
import SolarMinimap from './components/SolarMinimap';
import PlanetInfo from './components/PlanetInfo';
import ControlPanel from './components/ControlPanel';

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  
  // Audio Context references for cockpit sound synthesizers
  const audioContextRef = useRef<AudioContext | null>(null);
  const droneGainRef = useRef<GainNode | null>(null);
  const warpGainRef = useRef<GainNode | null>(null);
  const humGainRef = useRef<GainNode | null>(null);
  const alertGainRef = useRef<GainNode | null>(null);
  const humOscRef = useRef<OscillatorNode | null>(null);

  // Core application state
  const [currentPlanet, setCurrentPlanet] = useState<Planet>(SOLAR_SYSTEM_PLANETS[2]); // Earth is default
  const [gameState, setGameState] = useState<'home' | 'zooming' | 'playing'>('home');
  const [soundMuted, setSoundMuted] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [activeTab, setActiveTab] = useState<'landscape' | 'controls' | 'minimap'>('landscape');

  // Interactive Spaceship parameters
  const [sizeMultiplier, setSizeMultiplier] = useState(1.0);
  const [weather, setWeather] = useState<WeatherControls>({
    stormIntensity: 0.15,
    solarWind: 0.2,
    cloudDensity: 0.5,
    auroraIntensity: 0.1,
  });
  const [viewpoint, setViewpoint] = useState<ViewpointControls>({
    pitch: -0.15,
    yaw: 0.0,
    zoom: 1.5,
    proximity: 5.0, // start further away
    rotationSpeed: 0.4,
  });
  const [cockpit, setCockpit] = useState<CockpitState>({
    shields: 100,
    fuel: 100,
    isWarping: false,
    speedMultiplier: 1.0,
    shipTemperature: 45.2,
    engineOutput: 25,
    autoPilot: true,
    hullIntegrity: 100,
  });

  // Sound FX: Ship bridge hum boot sequence
  const startAudio = () => {
    if (gameState !== 'home') return;
    setGameState('zooming');
    
    // Zoom in animation
    setCockpit((prev) => ({ ...prev, isWarping: true }));
    let zoomStart = Date.now();
    const animateZoom = () => {
      const progress = (Date.now() - zoomStart) / 2000;
      if (progress < 1) {
        setViewpoint((prev) => ({
          ...prev,
          proximity: 5.0 - (2.2 * progress) // target 2.8
        }));
        requestAnimationFrame(animateZoom);
      } else {
        setViewpoint((prev) => ({ ...prev, proximity: 2.8 }));
        setGameState('playing');
        setCockpit((prev) => ({ ...prev, isWarping: false }));
      }
    };
    requestAnimationFrame(animateZoom);

    try {
      const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      audioContextRef.current = ctx;

      if (ctx.state === 'suspended') {
        ctx.resume();
      }

      // 1. Deep Sub-space Engine Drone
      const droneOsc = ctx.createOscillator();
      const droneGain = ctx.createGain();
      droneOsc.type = 'sawtooth';
      droneOsc.frequency.setValueAtTime(55, ctx.currentTime); // A1 note
      
      const lowpass = ctx.createBiquadFilter();
      lowpass.type = 'lowpass';
      lowpass.frequency.setValueAtTime(100, ctx.currentTime);
      lowpass.Q.setValueAtTime(4.0, ctx.currentTime);

      droneGain.gain.setValueAtTime(soundMuted ? 0 : 0.12, ctx.currentTime);
      
      droneOsc.connect(lowpass);
      lowpass.connect(droneGain);
      droneGain.connect(ctx.destination);
      droneOsc.start();
      droneGainRef.current = droneGain;

      // 2. Spaceship Computer Hum / Ventilation (LFO Modulated)
      const humOsc = ctx.createOscillator();
      const humGain = ctx.createGain();
      humOsc.type = 'sine';
      humOsc.frequency.setValueAtTime(110, ctx.currentTime); // A2 note

      const humLFO = ctx.createOscillator();
      const humLFOGain = ctx.createGain();
      humLFO.frequency.setValueAtTime(0.2, ctx.currentTime); // Slow sweep
      humLFOGain.gain.setValueAtTime(1.5, ctx.currentTime);

      humLFO.connect(humLFOGain);
      humLFOGain.connect(humOsc.frequency);
      humLFO.start();

      humGain.gain.setValueAtTime(soundMuted ? 0 : 0.08, ctx.currentTime);
      humOsc.connect(humGain);
      humGain.connect(ctx.destination);
      humOsc.start();
      humGainRef.current = humGain;
      humOscRef.current = humOsc;

      // 3. Hyperdrive Warp sweep synthesizer node
      const warpGain = ctx.createGain();
      warpGain.gain.setValueAtTime(0, ctx.currentTime);
      warpGain.connect(ctx.destination);
      warpGainRef.current = warpGain;

      // Warp start sound
      const warpOsc = ctx.createOscillator();
      warpOsc.type = 'sawtooth';
      warpOsc.frequency.setValueAtTime(100, ctx.currentTime);
      warpOsc.frequency.exponentialRampToValueAtTime(1400, ctx.currentTime + 1.2);
      
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(400, ctx.currentTime);
      filter.frequency.exponentialRampToValueAtTime(1600, ctx.currentTime + 1.2);

      warpGain.gain.setValueAtTime(0, ctx.currentTime);
      warpGain.gain.linearRampToValueAtTime(0.2, ctx.currentTime + 0.4);
      warpGain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 2.0);

      warpOsc.connect(filter);
      filter.connect(warpGain);
      warpOsc.start();
      warpOsc.stop(ctx.currentTime + 2.1);

      // 4. Alarm alerts node
      const alertGain = ctx.createGain();
      alertGain.gain.setValueAtTime(0, ctx.currentTime);
      alertGain.connect(ctx.destination);
      alertGainRef.current = alertGain;

      // Initial sensor scan ping chime
      playSensorPing(ctx);

    } catch (e) {
      console.error('AudioContext initiation failed:', e);
    }
  };

  // Trigger high-frequency sensor sweep ping
  const playSensorPing = (ctx: AudioContext) => {
    if (soundMuted) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    
    osc.type = 'sine';
    osc.frequency.setValueAtTime(1800, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(300, ctx.currentTime + 0.6);
    
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.6);
    
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.65);
  };

  // Sync volume nodes to mute setting
  useEffect(() => {
    if (gameState === 'home') return;
    const droneVal = soundMuted ? 0 : 0.12;
    const humVal = soundMuted ? 0 : 0.08;
    
    droneGainRef.current?.gain.setTargetAtTime(droneVal, audioContextRef.current!.currentTime, 0.2);
    humGainRef.current?.gain.setTargetAtTime(humVal, audioContextRef.current!.currentTime, 0.2);
  }, [soundMuted, gameState]);

  // Handle Hyperdrive flight warp to another planet
  const handleWarpToPlanet = (targetPlanet: Planet) => {
    if (cockpit.isWarping || targetPlanet.id === currentPlanet.id) return;

    // Start warp sequence
    setCockpit((prev) => ({
      ...prev,
      isWarping: true,
      fuel: Math.max(0, prev.fuel - 15),
      speedMultiplier: 12.0,
      shipTemperature: 89.4,
    }));

    // Trigger warp audio sweep synthesizer
    if (audioContextRef.current && !soundMuted) {
      const ctx = audioContextRef.current;
      const warpOsc = ctx.createOscillator();
      warpOsc.type = 'sawtooth';
      warpOsc.frequency.setValueAtTime(100, ctx.currentTime);
      // Sweep frequency up rapidly
      warpOsc.frequency.exponentialRampToValueAtTime(1400, ctx.currentTime + 1.2);
      
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(400, ctx.currentTime);
      filter.frequency.exponentialRampToValueAtTime(1600, ctx.currentTime + 1.2);

      warpGainRef.current?.gain.setValueAtTime(0, ctx.currentTime);
      warpGainRef.current?.gain.linearRampToValueAtTime(0.2, ctx.currentTime + 0.4);
      warpGainRef.current?.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 2.0);

      warpOsc.connect(filter);
      filter.connect(warpGainRef.current!);
      warpOsc.start();
      warpOsc.stop(ctx.currentTime + 2.1);
    }

    // Travel duration simulation
    setTimeout(() => {
      setCurrentPlanet(targetPlanet);
      setSizeMultiplier(1.0);
      setWeather({
        stormIntensity: targetPlanet.id === 'venus' ? 0.8 : targetPlanet.id === 'jupiter' ? 0.9 : 0.15,
        solarWind: targetPlanet.id === 'mercury' ? 0.95 : 0.2,
        cloudDensity: targetPlanet.hasClouds ? 0.6 : 0.0,
        auroraIntensity: targetPlanet.id === 'neptune' || targetPlanet.id === 'uranus' ? 0.7 : 0.1,
      });
      setViewpoint((prev) => ({
        ...prev,
        pitch: -0.15,
        yaw: 0.0,
        proximity: 2.8,
      }));

      // Return ship systems to normal flight mode
      setCockpit((prev) => ({
        ...prev,
        isWarping: false,
        speedMultiplier: 1.0,
        shipTemperature: 46.5,
      }));

      if (audioContextRef.current) {
        playSensorPing(audioContextRef.current);
      }
    }, 2000);
  };

  // Automatic ship bridge autopilot camera sweep
  useEffect(() => {
    if (!cockpit.autoPilot || cockpit.isWarping) return;
    
    let lastTime = Date.now();
    let frame: number;

    const animateAutopilot = () => {
      const now = Date.now();
      const dt = (now - lastTime) * 0.001;
      lastTime = now;

      setViewpoint((prev) => ({
        ...prev,
        yaw: prev.yaw + prev.rotationSpeed * 0.08 * dt,
      }));

      frame = requestAnimationFrame(animateAutopilot);
    };

    frame = requestAnimationFrame(animateAutopilot);
    return () => cancelAnimationFrame(frame);
  }, [cockpit.autoPilot, viewpoint.rotationSpeed, cockpit.isWarping]);

  // WebGL 3D Planet Shader compilation and rendering
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const gl = canvas.getContext('webgl');
    if (!gl) {
      console.error('WebGL context failed to initialize.');
      return;
    }

    // Vertex Shader
    const vsSource = `
      attribute vec4 aVertexPosition;
      void main() {
        gl_Position = aVertexPosition;
      }
    `;

    // High fidelity custom procedural planet shader
    const fsSource = `
      precision highp float;
      uniform float u_time;
      uniform vec2 u_resolution;

      // Planet Base Colors
      uniform vec3 u_baseColor;
      uniform vec3 u_atmColor;
      uniform float u_size;
      uniform float u_atmosphereDensity;
      uniform float u_detailScale;
      uniform int u_planetType; // 0=cratered rocky, 1=gas giant bands, 2=earth ocean/land, 3=smooth ice giant

      // Planetary Rings params
      uniform bool u_hasRings;
      uniform vec3 u_ringColor;
      uniform float u_ringMin;
      uniform float u_ringMax;

      // Climate & weather modulations
      uniform float u_stormIntensity;
      uniform float u_solarWind;
      uniform float u_cloudDensity;
      uniform float u_auroraIntensity;

      // Viewpoint and Camera offsets
      uniform float u_zoom;
      uniform float u_proximity;
      uniform vec2 u_rotation; // pitch, yaw

      uniform bool u_isWarping;

      // Hash, Noise and Fractal Brownian Motion generators
      float hash(vec3 p) {
        p = fract(p * vec3(123.34, 456.21, 789.18));
        p += dot(p, p.yzx + 19.19);
        return fract((p.x + p.y) * p.z);
      }

      float noise(vec3 p) {
        vec3 i = floor(p);
        vec3 f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        return mix(mix(mix(hash(i + vec3(0,0,0)), hash(i + vec3(1,0,0)), f.x),
                       mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
                   mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x),
                       mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y), f.z);
      }

      float fbm(vec3 p) {
        float v = 0.0;
        float a = 0.5;
        vec3 shift = vec3(100.0);
        for (int i = 0; i < 6; ++i) {
          v += a * noise(p);
          p = p * 2.0 + shift;
          a *= 0.5;
        }
        return v;
      }

      mat2 rot(float a) {
        float s = sin(a), c = cos(a);
        return mat2(c, -s, s, c);
      }

      // Mathematical exact ray-sphere intersection
      bool intersectSphere(vec3 ro, vec3 rd, float r, out float t0, out float t1) {
        float b = dot(ro, rd);
        float c = dot(ro, ro) - r * r;
        float h = b * b - c;
        if (h < 0.0) return false;
        float sh = sqrt(h);
        t0 = -b - sh;
        t1 = -b + sh;
        return true;
      }

      // Mathematical exact flat disk intersection
      bool intersectDisk(vec3 ro, vec3 rd, vec3 normal, float rMin, float rMax, out float t) {
        float denom = dot(rd, normal);
        if (abs(denom) < 1e-6) return false;
        t = -dot(ro, normal) / denom;
        if (t < 0.0) return false;
        vec3 p = ro + rd * t;
        float dist = length(p);
        return (dist >= rMin && dist <= rMax);
      }

      void main() {
        // Shift camera view left for awesome asymmetric cockpit look on desktop, full screen on small screens
        vec2 uv = (gl_FragCoord.xy - 0.5 * u_resolution.xy) / u_resolution.y;
        if (u_resolution.x > 800.0) {
          uv.x += 0.25; // Shift planet right, cockpit displays on left
        }

        // Camera setup
        vec3 ro = vec3(0.0, 0.0, u_proximity);
        vec3 rd = normalize(vec3(uv, u_zoom));

        // Pitch & yaw viewpoints
        float pitch = u_rotation.x;
        float yaw = u_rotation.y;
        ro.yz *= rot(pitch);
        rd.yz *= rot(pitch);
        ro.xz *= rot(yaw);
        rd.xz *= rot(yaw);

        // Light direction (Sun coordinates)
        vec3 lightDir = normalize(vec3(2.5, 1.2, -3.2));

        // --- BACKGROUND STARFIELD ---
        vec3 stars = vec3(0.0);
        
        for(float i=1.0; i<=4.0; i++) {
          vec2 starUV = uv * (i * 120.0);
          if (u_isWarping) {
            // Stars stretch into hyper-lines during warp travel
            starUV.y += u_time * 40.0 * i;
          } else {
            starUV += vec2(u_time * 0.008 * i, u_time * 0.002);
          }
          
          vec2 gridId = floor(starUV);
          vec2 gridUv = fract(starUV) - 0.5;
          
          if (u_isWarping) {
            gridUv.y /= 20.0;
          }
          
          float h = hash(vec3(gridId, i));
          if(h > 0.96) {
            float d = length(gridUv);
            float radius = mix(0.05, 0.3, hash(vec3(h, i, 2.0)));
            float starShape = smoothstep(radius, radius * 0.1, d);
            
            float m = sin(u_time * 3.0 + h * 6.28) * 0.5 + 0.5;
            float intensity = pow(h, 4.0) * m;
            vec3 starColor = mix(vec3(1.0, 0.9, 0.8), vec3(0.6, 0.85, 1.0), hash(vec3(h, i, 1.0)));
            
            stars += starColor * intensity * starShape * (2.0 / i);
          }
        }
        vec3 color = stars * 1.5;

        // Solar winds glowing streams passing behind planet
        if (u_solarWind > 0.0) {
          float swNoise = fbm(vec3(uv * 1.8 + vec2(u_time * 0.2, 0.0), u_time * 0.05));
          color += u_atmColor * swNoise * 0.15 * u_solarWind;
        }

        float planetRadius = u_size * 0.44;

        // --- OBJECTS RAY INTERSECTION ---
        float tSphere0, tSphere1;
        bool hitPlanet = intersectSphere(ro, rd, planetRadius, tSphere0, tSphere1);

        vec3 ringNormal = normalize(vec3(0.06, 0.94, 0.16));
        float tRing;
        float rMin = planetRadius * u_ringMin;
        float rMax = planetRadius * u_ringMax;
        bool hitRings = u_hasRings && intersectDisk(ro, rd, ringNormal, rMin, rMax, tRing);

        bool renderPlanet = false;
        bool renderRings = false;

        if (hitPlanet && hitRings) {
          if (tSphere0 < tRing) {
            renderPlanet = true;
          } else {
            renderRings = true;
          }
        } else if (hitPlanet) {
          renderPlanet = true;
        } else if (hitRings) {
          renderRings = true;
        }

        // 1. Render Planet Surface
        if (renderPlanet) {
          vec3 p = ro + rd * tSphere0;
          vec3 n = normalize(p);

          vec3 surfaceColor = u_baseColor;
          vec3 noisePos = n * u_detailScale;
          noisePos.xz *= rot(u_time * 0.05); // Spin surface

          if (u_planetType == 0) {
            // Rocky cratered surface (Mercury, Mars)
            float hNoise = fbm(noisePos);
            surfaceColor = mix(surfaceColor * 0.55, surfaceColor * 1.25, hNoise);
            
            // Add circular crater markers
            float crater = smoothstep(0.4, 0.46, sin(n.x * 22.0) * cos(n.y * 22.0) * sin(n.z * 22.0));
            surfaceColor = mix(surfaceColor, surfaceColor * 0.45, crater * 0.45);
          }
          else if (u_planetType == 1) {
            // Gas Giant atmospheric stripes (Jupiter, Saturn)
            float bands = sin(n.y * 19.0 + fbm(noisePos * 0.25) * 5.0) * 0.5 + 0.5;
            surfaceColor = mix(surfaceColor * 0.65, surfaceColor * 1.35, bands);

            // Red spot overlay on Jupiter
            if (u_baseColor.r > 0.72 && u_baseColor.b < 0.5) {
              float grsDist = length(n.xy - vec2(0.32, -0.2));
              if (grsDist < 0.12) {
                float grsGlow = smoothstep(0.12, 0.0, grsDist);
                surfaceColor = mix(surfaceColor, vec3(0.55, 0.12, 0.08), grsGlow * 0.9);
              }
            }
          }
          else if (u_planetType == 2) {
            // Earth oceans vs vegetative landmass
            float nCont = fbm(noisePos * 0.85);
            bool isOcean = nCont < 0.46;
            if (isOcean) {
              surfaceColor = vec3(0.06, 0.22, 0.55); // Blue ocean
            } else {
              surfaceColor = mix(vec3(0.14, 0.42, 0.14), vec3(0.42, 0.34, 0.18), smoothstep(0.46, 0.65, nCont)); // Continent
            }
            // Frozen Polar ice caps
            if (abs(n.y) > 0.76) {
              float iceGlow = smoothstep(0.76, 0.9, abs(n.y));
              surfaceColor = mix(surfaceColor, vec3(0.92, 0.92, 0.98), iceGlow);
            }
          }
          else if (u_planetType == 3) {
            // Ice Giant smooth swirls (Uranus, Neptune)
            float smoothNoise = fbm(noisePos * 0.35);
            surfaceColor = mix(surfaceColor * 0.82, surfaceColor * 1.18, smoothNoise);
          }

          // --- Moving weather clouds layer ---
          if (u_cloudDensity > 0.0) {
            vec3 cloudPos = noisePos * 1.12;
            cloudPos.xz *= rot(u_time * 0.08); // clouds rotate independently
            float cNoise = fbm(cloudPos);
            float cloudAlpha = smoothstep(0.46 - u_cloudDensity * 0.2, 0.72, cNoise);
            surfaceColor = mix(surfaceColor, vec3(0.92, 0.94, 0.98), cloudAlpha * u_cloudDensity * 0.92);
          }

          // --- Aurora active discharges ---
          if (u_auroraIntensity > 0.0 && abs(n.y) > 0.65) {
            float auroraLimit = smoothstep(0.65, 0.86, abs(n.y));
            float auroraWaves = sin(n.x * 24.0 + u_time * 3.5) * cos(n.z * 24.0 + u_time * 2.5) * 0.5 + 0.5;
            vec3 auroraColor = vec3(0.1, 0.85, 0.35) * auroraWaves * auroraLimit * u_auroraIntensity;
            surfaceColor += auroraColor;
          }

          // Lighting math
          float diff = max(dot(n, lightDir), 0.0);
          float ambient = 0.05;

          // Shadows cast by ring system onto surface
          float shadow = 1.0;
          if (u_hasRings) {
            float tShadowRing;
            if (intersectDisk(p + n * 0.001, lightDir, ringNormal, rMin, rMax, tShadowRing)) {
              shadow = 0.38;
            }
          }

          vec3 litColor = surfaceColor * (diff * shadow + ambient);

          // Specular highlights
          vec3 viewDir = normalize(ro - p);
          vec3 reflectDir = reflect(-lightDir, n);
          float spec = pow(max(dot(viewDir, reflectDir), 0.0), 20.0) * 0.28;
          litColor += vec3(0.9, 0.95, 1.0) * spec * shadow;

          // Rim atmospheric scattering glow
          float rim = pow(1.0 - max(dot(n, viewDir), 0.0), 3.0);
          litColor += u_atmColor * rim * u_atmosphereDensity * 0.75;

          // Intermittent lightning flashes during heavy storm weather
          if (u_stormIntensity > 0.65) {
            float flash = sin(u_time * 12.0) * cos(u_time * 6.0) * 0.5 + 0.5;
            if (flash > 0.82) {
              litColor += vec3(0.78, 0.88, 1.0) * (flash - 0.82) * 2.8 * u_stormIntensity;
            }
          }

          color = litColor;
        }

        // 2. Render Rings System
        else if (renderRings) {
          vec3 p = ro + rd * tRing;
          float dist = length(p);

          // Ring bands procedurals
          float ringNoise = fbm(vec3(dist * 22.0, 0.0, u_time * 0.08));
          float bandDensity = sin(dist * 65.0) * 0.45 + 0.55;
          float alpha = (bandDensity * 0.45 + ringNoise * 0.55) * 0.72;

          // Planet casting shadow on rings
          float shadow = 1.0;
          float tShadowPlanet0, tShadowPlanet1;
          if (intersectSphere(p, lightDir, planetRadius, tShadowPlanet0, tShadowPlanet1)) {
            if (tShadowPlanet0 > 0.0) {
              shadow = 0.04; // Core planet shadow occlusion
            }
          }

          vec3 ringLit = u_ringColor * shadow * (max(dot(ringNormal, lightDir), 0.12) + 0.08);
          color = mix(color, ringLit, alpha);
        }

        // Gamma correction
        color = pow(color, vec3(0.4545));
        gl_FragColor = vec4(color, 1.0);
      }
    `;

    // Shader builder utilities
    function createShader(gl: WebGLRenderingContext, type: number, source: string) {
      const shader = gl.createShader(type);
      if (!shader) return null;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        console.error(gl.getShaderInfoLog(shader));
        gl.deleteShader(shader);
        return null;
      }
      return shader;
    }

    const vertexShader = createShader(gl, gl.VERTEX_SHADER, vsSource);
    const fragmentShader = createShader(gl, gl.FRAGMENT_SHADER, fsSource);
    if (!vertexShader || !fragmentShader) return;

    const program = gl.createProgram();
    if (!program) return;
    gl.attachShader(program, vertexShader);
    gl.attachShader(program, fragmentShader);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      console.error(gl.getProgramInfoLog(program));
      return;
    }
    gl.useProgram(program);

    // Bind full screen quad vertices
    const positionBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer);
    const positions = new Float32Array([-1, 1, 1, 1, -1, -1, 1, -1]);
    gl.bufferData(gl.ARRAY_BUFFER, positions, gl.STATIC_DRAW);

    const positionAttributeLocation = gl.getAttribLocation(program, 'aVertexPosition');
    gl.enableVertexAttribArray(positionAttributeLocation);
    gl.vertexAttribPointer(positionAttributeLocation, 2, gl.FLOAT, false, 0, 0);

    // Lookups for uniform coordinates
    const uniforms = {
      time: gl.getUniformLocation(program, 'u_time'),
      res: gl.getUniformLocation(program, 'u_resolution'),
      baseColor: gl.getUniformLocation(program, 'u_baseColor'),
      atmColor: gl.getUniformLocation(program, 'u_atmColor'),
      size: gl.getUniformLocation(program, 'u_size'),
      atmDensity: gl.getUniformLocation(program, 'u_atmosphereDensity'),
      detailScale: gl.getUniformLocation(program, 'u_detailScale'),
      planetType: gl.getUniformLocation(program, 'u_planetType'),
      hasRings: gl.getUniformLocation(program, 'u_hasRings'),
      ringColor: gl.getUniformLocation(program, 'u_ringColor'),
      ringMin: gl.getUniformLocation(program, 'u_ringMin'),
      ringMax: gl.getUniformLocation(program, 'u_ringMax'),
      stormIntensity: gl.getUniformLocation(program, 'u_stormIntensity'),
      solarWind: gl.getUniformLocation(program, 'u_solarWind'),
      cloudDensity: gl.getUniformLocation(program, 'u_cloudDensity'),
      auroraIntensity: gl.getUniformLocation(program, 'u_auroraIntensity'),
      zoom: gl.getUniformLocation(program, 'u_zoom'),
      proximity: gl.getUniformLocation(program, 'u_proximity'),
      rotation: gl.getUniformLocation(program, 'u_rotation'),
      isWarping: gl.getUniformLocation(program, 'u_isWarping'),
    };

    // Keep viewpoint references in windows for instant access inside drag handle events
    (window as any)._targetYaw = viewpoint.yaw;
    (window as any)._targetPitch = viewpoint.pitch;

    // Interactive mouse dragging handles to rotation yaw & pitch
    let isDragging = false;
    let lastMouseX = 0, lastMouseY = 0;

    const handleMouseDown = (e: MouseEvent) => {
      // Ignore click if clicking cockpit control buttons
      if ((e.target as HTMLElement).closest('.pointer-events-auto')) return;
      isDragging = true;
      lastMouseX = e.clientX;
      lastMouseY = e.clientY;
    };

    const handleMouseMove = (e: MouseEvent) => {
      if (!isDragging) return;
      const dx = e.clientX - lastMouseX;
      const dy = e.clientY - lastMouseY;

      const newYaw = ((window as any)._targetYaw || 0) - dx * 0.007;
      const newPitch = ((window as any)._targetPitch || 0) + dy * 0.007;
      const clampedPitch = Math.max(-Math.PI / 3, Math.min(Math.PI / 3, newPitch));

      (window as any)._targetYaw = newYaw;
      (window as any)._targetPitch = clampedPitch;

      setViewpoint((prev) => ({
        ...prev,
        yaw: newYaw,
        pitch: clampedPitch,
      }));

      lastMouseX = e.clientX;
      lastMouseY = e.clientY;
    };

    const handleMouseUp = () => {
      isDragging = false;
    };

    // Setup viewport listener
    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      gl.viewport(0, 0, canvas.width, canvas.height);
    };

    window.addEventListener('mousedown', handleMouseDown);
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
    window.addEventListener('resize', resize);
    resize();

    let animationFrameId: number;
    let lastRenderTime = 0;

    const render = (time: number) => {
      const dt = time - lastRenderTime;
      lastRenderTime = time;

      // Sync latest parameters back to shader uniforms
      gl.uniform1f(uniforms.time, time * 0.001);
      gl.uniform2f(uniforms.res, canvas.width, canvas.height);

      // Planet parameters
      const base = (window as any)._planetBaseColor || [1.0, 1.0, 1.0];
      const atm = (window as any)._planetAtmColor || [0.5, 0.5, 1.0];
      gl.uniform3f(uniforms.baseColor, base[0], base[1], base[2]);
      gl.uniform3f(uniforms.atmColor, atm[0], atm[1], atm[2]);

      gl.uniform1f(uniforms.size, (window as any)._planetSize || 1.0);
      gl.uniform1f(uniforms.atmDensity, (window as any)._atmDensity || 0.5);
      gl.uniform1f(uniforms.detailScale, (window as any)._detailScale || 10.0);
      gl.uniform1i(uniforms.planetType, (window as any)._planetType !== undefined ? (window as any)._planetType : 2);

      // Rings
      gl.uniform1i(uniforms.hasRings, (window as any)._hasRings ? 1 : 0);
      const rc = (window as any)._ringColor || [1.0, 1.0, 1.0];
      gl.uniform3f(uniforms.ringColor, rc[0], rc[1], rc[2]);
      gl.uniform1f(uniforms.ringMin, (window as any)._ringMin || 1.4);
      gl.uniform1f(uniforms.ringMax, (window as any)._ringMax || 2.4);

      // Weather Controls
      gl.uniform1f(uniforms.stormIntensity, (window as any)._stormIntensity !== undefined ? (window as any)._stormIntensity : 0.15);
      gl.uniform1f(uniforms.solarWind, (window as any)._solarWind !== undefined ? (window as any)._solarWind : 0.2);
      gl.uniform1f(uniforms.cloudDensity, (window as any)._cloudDensity !== undefined ? (window as any)._cloudDensity : 0.5);
      gl.uniform1f(uniforms.auroraIntensity, (window as any)._auroraIntensity !== undefined ? (window as any)._auroraIntensity : 0.1);

      // Viewpoint Controls
      gl.uniform1f(uniforms.zoom, (window as any)._zoom || 1.5);
      gl.uniform1f(uniforms.proximity, (window as any)._proximity || 2.8);
      gl.uniform2f(uniforms.rotation, (window as any)._targetPitch || 0.0, (window as any)._targetYaw || 0.0);
      gl.uniform1i(uniforms.isWarping, (window as any)._isWarping ? 1 : 0);

      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

      animationFrameId = requestAnimationFrame(render);
    };

    animationFrameId = requestAnimationFrame(render);

    return () => {
      window.removeEventListener('mousedown', handleMouseDown);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
      window.removeEventListener('resize', resize);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  // Sync state to window so render loop reads them instantly without latency or React delay
  useEffect(() => {
    (window as any)._planetBaseColor = currentPlanet.baseColor;
    (window as any)._planetAtmColor = currentPlanet.atmColor;
    (window as any)._planetSize = currentPlanet.sizeMultiplier * sizeMultiplier;
    (window as any)._atmDensity = currentPlanet.atmosphereDensity;
    (window as any)._detailScale = currentPlanet.detailScale;
    
    // Set planet type index: 0=cratered, 1=gas giant bands, 2=earth, 3=ice giant
    let typeIndex = 0;
    if (currentPlanet.id === 'mercury' || currentPlanet.id === 'mars') typeIndex = 0;
    else if (currentPlanet.id === 'venus' || currentPlanet.id === 'jupiter' || currentPlanet.id === 'saturn') typeIndex = 1;
    else if (currentPlanet.id === 'earth') typeIndex = 2;
    else if (currentPlanet.id === 'uranus' || currentPlanet.id === 'neptune') typeIndex = 3;
    (window as any)._planetType = typeIndex;

    (window as any)._hasRings = currentPlanet.hasRings;
    (window as any)._ringColor = currentPlanet.ringColor || [1.0, 1.0, 1.0];
    (window as any)._ringMin = currentPlanet.ringRadiusMin || 1.4;
    (window as any)._ringMax = currentPlanet.ringRadiusMax || 2.4;

    (window as any)._stormIntensity = weather.stormIntensity;
    (window as any)._solarWind = weather.solarWind;
    (window as any)._cloudDensity = weather.cloudDensity;
    (window as any)._auroraIntensity = weather.auroraIntensity;

    (window as any)._zoom = viewpoint.zoom;
    (window as any)._proximity = viewpoint.proximity;
    (window as any)._targetPitch = viewpoint.pitch;
    (window as any)._targetYaw = viewpoint.yaw;
    (window as any)._isWarping = cockpit.isWarping;
  }, [currentPlanet, sizeMultiplier, weather, viewpoint, cockpit.isWarping]);

  const resetPlanetControls = () => {
    setSizeMultiplier(1.0);
    setWeather({
      stormIntensity: currentPlanet.id === 'venus' ? 0.8 : currentPlanet.id === 'jupiter' ? 0.9 : 0.15,
      solarWind: currentPlanet.id === 'mercury' ? 0.95 : 0.2,
      cloudDensity: currentPlanet.hasClouds ? 0.6 : 0.0,
      auroraIntensity: currentPlanet.id === 'neptune' || currentPlanet.id === 'uranus' ? 0.7 : 0.1,
    });
    setViewpoint({
      pitch: -0.15,
      yaw: 0.0,
      zoom: 1.5,
      proximity: 2.8,
      rotationSpeed: 0.4,
    });
  };

  return (
    <div className="fixed inset-0 bg-black text-white font-sans overflow-hidden">
      {/* 3D WebGL Canvas Layer */}
      <canvas ref={canvasRef} className="w-full h-full block cursor-grab active:cursor-grabbing" />

      {/* Entry Cockpit Startup Sequence */}
      <AnimatePresence>
        {gameState === 'home' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 1.05 }}
            className="absolute inset-0 z-[100] flex flex-col items-center justify-center bg-black/40 backdrop-blur-sm p-4"
          >
            <div className="absolute top-8 left-8 font-sans text-[10px] tracking-[0.25em] text-white/50 uppercase font-semibold">
              <span className="text-white/80">Orbitals: Solar Explorer</span> - v1.0
            </div>

            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
              className="flex flex-col items-center justify-center space-y-12 max-w-2xl text-center"
            >
              <div className="w-20 h-20 rounded-full border border-white/20 flex items-center justify-center text-white/80">
                <Ship className="w-8 h-8" />
              </div>

              <div className="space-y-4">
                <h1 className="text-white font-sans text-4xl md:text-5xl tracking-[0.3em] font-light uppercase">
                  Orbitals
                </h1>
                <p className="text-white/50 font-sans text-[11px] tracking-[0.25em] uppercase font-semibold">
                  Planetary Atmospheric Visualizer
                </p>
              </div>

              <div className="w-12 h-[1px] bg-white/20" />

              <p className="text-white/60 font-sans text-[13px] leading-relaxed max-w-lg tracking-wide font-light">
                Initialize the primary command bridge to begin your atmospheric scanning voyage across the eight principal worlds of the solar system.
              </p>

              <button
                onClick={startAudio}
                className="px-12 py-4 bg-white text-black font-sans text-[11px] font-bold uppercase tracking-[0.2em] rounded-full hover:bg-neutral-200 transition-all shadow-[0_0_30px_rgba(255,255,255,0.1)] cursor-pointer active:scale-95"
              >
                Initialize Bridge
              </button>
            </motion.div>
            
            <div className="absolute bottom-8 font-sans text-[10px] tracking-[0.2em] text-white/40 uppercase font-semibold">
              Created by Nilay Mishra
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Cockpit HUD Layout */}
      {gameState === 'playing' && (
        <CockpitHUD
          currentPlanet={currentPlanet}
          cockpitState={cockpit}
          viewpoint={viewpoint}
          weather={weather}
          onHomeToggle={() => setGameState('home')}
          onAutoPilotToggle={() => setCockpit((p) => ({ ...p, autoPilot: !p.autoPilot }))}
        />
      )}

      {/* Side HUD Control Deck Panel */}
      {gameState === 'playing' && (
        <div className={`fixed z-45 transition-all duration-500 ease-out ${isCollapsed ? 'bottom-10 right-10' : 'inset-0 md:bottom-10 md:right-10 md:top-auto md:left-auto'}`}>
          <AnimatePresence mode="wait">
            {isCollapsed ? (
              <motion.button
                key="collapsed-btn"
                layoutId="bridge-panel"
                onClick={() => setIsCollapsed(false)}
                className="px-6 py-4 bg-white/[0.03] hover:bg-white/[0.06] backdrop-blur-md border border-white/10 rounded-2xl flex items-center gap-3 transition-all shadow-[0_8px_32px_0_rgba(0,0,0,0.5)] pointer-events-auto cursor-pointer"
              >
                <Terminal className="w-4 h-4 text-white/60" />
                <span className="font-sans text-[10px] tracking-[0.25em] text-white/80 font-semibold uppercase">
                  Command Deck
                </span>
              </motion.button>
            ) : (
              <motion.div
                key="expanded-deck"
                layoutId="bridge-panel"
                className="w-full h-full md:w-[340px] md:h-[78vh] bg-white/[0.01] backdrop-blur-md md:border md:border-white/10 shadow-[0_8px_32px_0_rgba(0,0,0,0.5)] md:rounded-2xl overflow-hidden flex flex-col pointer-events-auto"
              >
                {/* Header Section */}
                <div className="border-b border-white/10 p-4">
                  <div className="flex justify-between items-center">
                    <div className="flex items-center gap-2">
                      <div className="w-1.5 h-1.5 rounded-full bg-white/60 animate-pulse" />
                      <h2 className="text-white/90 font-sans text-[11px] uppercase tracking-[0.2em] font-semibold">Command Deck</h2>
                    </div>
                    <button
                      onClick={() => setIsCollapsed(true)}
                      className="text-white/40 font-sans text-[8px] uppercase tracking-widest font-bold hover:text-white transition-colors cursor-pointer bg-white/5 px-2 py-1 rounded-md"
                    >
                      Hide
                    </button>
                  </div>

                  {/* Audio mute and navigation controls */}
                  <div className="flex items-center justify-between mt-5">
                    <div className="flex gap-2 w-full pr-4">
                      <button
                        onClick={() => setActiveTab('landscape')}
                        className={`flex-1 text-[9px] font-sans uppercase tracking-[0.15em] pb-2 border-b-2 transition-all font-semibold ${
                          activeTab === 'landscape' ? 'text-white border-white' : 'text-white/40 border-transparent hover:text-white/80'
                        }`}
                      >
                        Intelligence
                      </button>
                      <button
                        onClick={() => setActiveTab('controls')}
                        className={`flex-1 text-[9px] font-sans uppercase tracking-[0.15em] pb-2 border-b-2 transition-all font-semibold ${
                          activeTab === 'controls' ? 'text-white border-white' : 'text-white/40 border-transparent hover:text-white/80'
                        }`}
                      >
                        Modifiers
                      </button>
                      <button
                        onClick={() => setActiveTab('minimap')}
                        className={`flex-1 text-[9px] font-sans uppercase tracking-[0.15em] pb-2 border-b-2 transition-all font-semibold ${
                          activeTab === 'minimap' ? 'text-white border-white' : 'text-white/40 border-transparent hover:text-white/80'
                        }`}
                      >
                        Navigation
                      </button>
                    </div>

                    <button
                      onClick={() => setSoundMuted(!soundMuted)}
                      className="text-white/40 hover:text-white transition-colors cursor-pointer mb-2"
                      title={soundMuted ? 'Unmute Systems' : 'Mute Systems'}
                    >
                      {soundMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {/* Main scrollable body area */}
                <div className="flex-1 overflow-y-auto p-4 space-y-4 max-h-[65vh]">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={activeTab}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.15 }}
                    >
                      {activeTab === 'landscape' && (
                        <PlanetInfo
                          planet={currentPlanet}
                          weather={weather}
                          sizeMultiplier={sizeMultiplier}
                          proximity={viewpoint.proximity}
                        />
                      )}

                      {activeTab === 'controls' && (
                        <ControlPanel
                          planet={currentPlanet}
                          sizeMultiplier={sizeMultiplier}
                          onSizeChange={setSizeMultiplier}
                          weather={weather}
                          onWeatherChange={(val) => setWeather((prev) => ({ ...prev, ...val }))}
                          viewpoint={viewpoint}
                          onViewpointChange={(val) => setViewpoint((prev) => ({ ...prev, ...val }))}
                          onResetControls={resetPlanetControls}
                        />
                      )}

                      {activeTab === 'minimap' && (
                        <SolarMinimap
                          currentPlanet={currentPlanet}
                          onPlanetSelect={handleWarpToPlanet}
                          isWarping={cockpit.isWarping}
                        />
                      )}
                    </motion.div>
                  </AnimatePresence>
                </div>

                {/* Footer specs readout */}
                <div className="border-t border-white/5 p-4 bg-white/[0.01] font-sans text-[8px] text-white/30 flex justify-between uppercase tracking-wider">
                  <span>SYSTEM ACTIVE</span>
                  <span>UTC TIME: {new Date().toISOString().substring(11, 19)}</span>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
