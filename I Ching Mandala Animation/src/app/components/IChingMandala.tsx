import React, { useMemo } from 'react';
import { motion } from 'motion/react';

// --- Constants & Helpers ---

// FUXI (EARLIER HEAVEN) BINARY ORDER
const FUXI_HEXAGRAMS = Array.from({ length: 64 }, (_, i) => {
  const bits = [];
  for (let b = 0; b < 6; b++) {
      bits.push((i >> b) & 1);
  }
  return bits;
});

// TRIGRAMS (Earlier Heaven)
const TRIGRAMS_FUXI = [
  [1, 1, 1], // Qian (S)
  [0, 1, 1], // Dui (SE)
  [1, 0, 1], // Li (E)
  [0, 0, 1], // Zhen (NE)
  [0, 0, 0], // Kun (N)
  [1, 0, 0], // Gen (NW)
  [0, 1, 0], // Kan (W)
  [1, 1, 0], // Xun (SW)
];

// --- Sub-components ---

const HexLine = ({ isYang, width, height, color, glow }: { isYang: boolean; width: number; height: number; color: string; glow?: boolean }) => {
  if (isYang) {
    return (
      <div 
        style={{ 
          width, 
          height, 
          backgroundColor: color,
          borderRadius: height / 2,
          boxShadow: glow ? `0 0 ${height * 2}px ${color}` : 'none'
        }} 
      />
    );
  }
  
  // Broken Line
  return (
    <div 
      style={{ width, height }} 
      className="flex justify-between"
    >
        <div style={{ width: width * 0.4, height: '100%', backgroundColor: color, borderRadius: height/2, boxShadow: glow ? `0 0 ${height * 2}px ${color}` : 'none' }} />
        <div style={{ width: width * 0.4, height: '100%', backgroundColor: color, borderRadius: height/2, boxShadow: glow ? `0 0 ${height * 2}px ${color}` : 'none' }} />
    </div>
  );
};

const Hexagram = ({ lines, width, gap, lineHeight, color, glow }: { lines: number[]; width: number; gap: number; lineHeight: number; color: string; glow?: boolean }) => {
  return (
    <div className="flex flex-col-reverse items-center justify-center" style={{ gap }}>
      {lines.map((val, i) => (
        <HexLine key={i} isYang={val === 1} width={width} height={lineHeight} color={color} glow={glow} />
      ))}
    </div>
  );
};

// --- Atmosphere Components ---

const MistLayer = ({ delay = 0, duration = 20, direction = 1, opacity = 0.3 }) => (
  <motion.div 
    className="absolute inset-[-50%]"
    initial={{ rotate: 0 }}
    animate={{ rotate: 360 * direction }}
    transition={{ duration, repeat: Infinity, ease: "linear", delay }}
    style={{ opacity }}
  >
     <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-neutral-800/20 via-transparent to-transparent blur-3xl transform scale-150" />
     <div className="absolute top-[20%] left-[20%] w-1/2 h-1/2 bg-amber-900/10 blur-[100px] rounded-full mix-blend-screen" />
     <div className="absolute bottom-[20%] right-[20%] w-1/2 h-1/2 bg-indigo-900/20 blur-[100px] rounded-full mix-blend-screen" />
  </motion.div>
);

const IncenseSmoke = () => {
    const wisps = Array.from({ length: 5 });
    return (
        <div className="absolute inset-0 pointer-events-none flex items-center justify-center overflow-visible">
            {wisps.map((_, i) => (
                <motion.div
                    key={i}
                    className="absolute w-2 h-32 bg-gradient-to-t from-amber-100/10 to-transparent blur-xl origin-bottom"
                    style={{ bottom: '50%' }}
                    initial={{ opacity: 0, scaleY: 0.5, y: 0, x: 0 }}
                    animate={{ 
                        opacity: [0, 0.4, 0],
                        scaleY: [0.5, 2, 3],
                        y: [0, -100 - Math.random() * 100],
                        x: [0, (Math.random() - 0.5) * 50]
                    }}
                    transition={{
                        duration: 4 + Math.random() * 4,
                        repeat: Infinity,
                        delay: Math.random() * 5,
                        ease: "easeInOut"
                    }}
                />
            ))}
        </div>
    );
}

// --- Main Mandala ---

export const IChingMandala: React.FC = () => {
  return (
    <div className="relative w-full h-screen bg-[#020202] overflow-hidden flex items-center justify-center">
        
        {/* --- Atmosphere: Background Mist --- */}
        <MistLayer duration={60} direction={1} opacity={0.2} />
        <MistLayer duration={45} direction={-1} opacity={0.15} />

        {/* --- Main Container --- */}
        <div className="relative w-[800px] h-[800px] flex items-center justify-center scale-50 md:scale-75 lg:scale-90 transition-transform duration-1000">
            
            {/* Subtle Grid / Sacred Geometry Lines */}
            <div className="absolute inset-0 rounded-full border border-amber-500/5 opacity-20" />
            <div className="absolute inset-[25%] rounded-full border border-amber-500/5 opacity-20" />
            
            {/* --- Outer Ring: 64 Hexagrams --- */}
            {/* Rotate slowly clockwise */}
            <motion.div 
                className="absolute inset-0"
                animate={{ rotate: 360 }}
                transition={{ duration: 360, repeat: Infinity, ease: "linear" }}
            >
                {FUXI_HEXAGRAMS.map((bits, i) => {
                    const angle = (i / 64) * 360;
                    const radius = 280; // Adjusted for better spacing
                    
                    return (
                        <div 
                            key={i}
                            className="absolute left-1/2 top-1/2 origin-top-left"
                            style={{
                                transform: `rotate(${angle}deg) translate(${radius}px) rotate(90deg) translate(-50%, -50%)`
                            }}
                        >
                            <div className="opacity-60 hover:opacity-100 transition-all duration-500 group">
                                <Hexagram 
                                    lines={bits} 
                                    width={20} 
                                    lineHeight={2} 
                                    gap={2} 
                                    color="#d4d4d8" // zinc-300
                                    glow
                                />
                                {/* Glow reflection */}
                                <div className="absolute inset-0 bg-amber-500/20 blur-md opacity-0 group-hover:opacity-100 transition-opacity" />
                            </div>
                        </div>
                    );
                })}
            </motion.div>

            {/* --- Middle Ring: Trigrams --- */}
            {/* Rotate counter-clockwise */}
            <motion.div 
                className="absolute inset-0"
                animate={{ rotate: -360 }}
                transition={{ duration: 180, repeat: Infinity, ease: "linear" }}
            >
                 {TRIGRAMS_FUXI.map((bits, i) => {
                    const angle = (i / 8) * 360;
                    const radius = 190; // Adjusted for better spacing
                    
                    return (
                        <div 
                            key={i}
                            className="absolute left-1/2 top-1/2 origin-top-left"
                            style={{
                                transform: `rotate(${angle}deg) translate(${radius}px) rotate(90deg) translate(-50%, -50%)`
                            }}
                        >
                            <div className="opacity-80">
                                <Hexagram 
                                    lines={bits} 
                                    width={40} 
                                    lineHeight={5} 
                                    gap={4} 
                                    color="#fbbf24" // amber-400
                                    glow
                                />
                            </div>
                        </div>
                    );
                })}
            </motion.div>

            {/* --- Inner Decoration Ring --- */}
            <motion.div 
                className="absolute inset-[30%] rounded-full border border-amber-500/10 border-dashed"
                animate={{ rotate: 360 }}
                transition={{ duration: 240, repeat: Infinity, ease: "linear" }}
            />

            {/* --- The Center: Glowing Black Hole / Dark Star --- */}
            <div className="absolute z-10 flex items-center justify-center">
                 {/* Outer Glow / Aura */}
                 <motion.div 
                    className="absolute w-[30rem] h-[30rem] bg-amber-600/5 rounded-full blur-[80px]"
                    animate={{ opacity: [0.2, 0.5, 0.2], scale: [0.9, 1.1, 0.9] }}
                    transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
                 />
                 
                 {/* Incense / Smoke rising from center */}
                 <IncenseSmoke />

                 {/* The Singularity Container - Scaled up 50% */}
                 <div className="relative flex items-center justify-center scale-150">
                     {/* Rotating Rays/Corona */}
                     <motion.div 
                        className="absolute w-56 h-56 opacity-30 mix-blend-screen"
                        animate={{ rotate: 360 }}
                        transition={{ duration: 60, repeat: Infinity, ease: "linear" }}
                     >
                        <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-amber-900/20 to-transparent blur-sm" />
                        <div className="absolute top-0 left-1/2 w-1 h-full bg-gradient-to-b from-transparent via-amber-500/20 to-transparent" />
                        <div className="absolute top-1/2 left-0 w-full h-1 bg-gradient-to-r from-transparent via-amber-500/20 to-transparent" />
                     </motion.div>

                    {/* Accretion Disk Ring */}
                     <motion.div 
                        className="absolute w-44 h-44 rounded-full border border-amber-500/20 opacity-40"
                        style={{ borderStyle: 'dashed' }}
                        animate={{ rotate: -360 }}
                        transition={{ duration: 40, repeat: Infinity, ease: "linear" }}
                     />

                     {/* The Black Hole Itself */}
                     <motion.div 
                        className="relative w-36 h-36 rounded-full bg-black shadow-[0_0_50px_rgba(245,158,11,0.2)] flex items-center justify-center z-20 overflow-hidden"
                        initial={{ scale: 0.9 }}
                        animate={{ scale: [0.9, 0.95, 0.9] }}
                        transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
                     >
                        {/* Event Horizon Rim */}
                        <div className="absolute inset-0 rounded-full border-[1px] border-amber-500/30 blur-[1px]" />
                        <div className="absolute inset-0 rounded-full shadow-[inset_0_0_20px_rgba(245,158,11,0.2)]" />
                        
                        {/* Inner Void Texture */}
                        <div className="absolute inset-0 bg-black" />
                        
                        {/* Subtle inner star/light trapped */}
                        <motion.div 
                             className="absolute w-1 h-1 bg-white rounded-full blur-[1px]"
                             animate={{ opacity: [0, 1, 0] }}
                             transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                        />
                     </motion.div>
                 </div>
            </div>

            {/* --- Foreground Mist/Clouds --- */}
             <MistLayer delay={5} duration={50} direction={-1} opacity={0.1} />
        </div>

        {/* --- Vignette & Texture Overlay --- */}
        <div className="absolute inset-0 pointer-events-none bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 brightness-100 contrast-150 mix-blend-overlay" />
        <div className="absolute inset-0 pointer-events-none bg-radial-[circle_at_center,_transparent_10%,_#000000_90%]" />
    </div>
  );
};
