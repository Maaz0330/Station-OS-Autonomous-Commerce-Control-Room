import React from 'react';
import type { AgentClass, AgentStatus } from '../types/station';

interface WireframeRobotProps {
  agentClass: AgentClass;
  name: string;
  status: AgentStatus;
}

export const WireframeRobot: React.FC<WireframeRobotProps> = ({ agentClass, name, status }) => {
  const stroke = status === 'blocked' ? '#FF7A1A' : '#1EF28A';
  const dimStroke = status === 'blocked' ? '#a64d0f' : '#0f8c53';

  return (
    <div className="relative w-full h-full min-h-[340px] flex flex-col items-center justify-center overflow-hidden terminal-panel bg-[#03100e]">
      {/* Background schematic grid */}
      <div
        className="absolute inset-0 opacity-20 pointer-events-none"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(30,242,138,0.22) 1px, transparent 1px), linear-gradient(to bottom, rgba(30,242,138,0.22) 1px, transparent 1px)',
          backgroundSize: '22px 22px',
        }}
      />

      {/* Vertical scan sweep */}
      <div
        className="absolute inset-x-0 h-16 pointer-events-none wireframe-scan"
        style={{
          background: `linear-gradient(180deg, transparent, ${stroke}22, transparent)`,
        }}
      />

      {/* Top schematic labels */}
      <div className="absolute top-3 left-3 right-3 flex items-center justify-between text-[10px] tracking-widest uppercase">
        <span style={{ color: stroke }}>UNIT // {name}</span>
        <span className="text-[#3d9981]">CLASS: {agentClass}</span>
      </div>

      {/* Original glowing green wireframe robot SVG */}
      <svg
        viewBox="0 0 280 340"
        className="w-[260px] h-[310px] relative z-10"
        style={{ filter: `drop-shadow(0 0 8px ${stroke}66)` }}
      >
        {/* Rotating telemetry halo */}
        <g className="spin-slow" style={{ transformOrigin: '140px 140px' }}>
          <circle
            cx="140"
            cy="140"
            r="102"
            fill="none"
            stroke={dimStroke}
            strokeWidth="1"
            strokeDasharray="8 6"
          />
          <circle
            cx="140"
            cy="140"
            r="112"
            fill="none"
            stroke={stroke}
            strokeOpacity="0.28"
            strokeWidth="1"
            strokeDasharray="2 12"
          />
        </g>

        {/* Ground ring */}
        <ellipse cx="140" cy="306" rx="76" ry="14" fill="none" stroke={stroke} strokeOpacity="0.55" strokeWidth="1.2" />
        <ellipse cx="140" cy="306" rx="46" ry="8" fill="none" stroke={dimStroke} strokeWidth="1" />

        {/* Antennae */}
        {agentClass === 'COMMANDER' ? (
          <>
            <polygon points="140,26 130,44 150,44" fill="none" stroke={stroke} strokeWidth="1.5" />
            <line x1="112" y1="54" x2="104" y2="30" stroke={stroke} strokeWidth="1.4" />
            <line x1="168" y1="54" x2="176" y2="30" stroke={stroke} strokeWidth="1.4" />
            <circle cx="104" cy="30" r="3" fill={stroke} />
            <circle cx="176" cy="30" r="3" fill={stroke} />
          </>
        ) : (
          <>
            <line x1="140" y1="50" x2="140" y2="26" stroke={stroke} strokeWidth="1.4" />
            <circle cx="140" cy="24" r="3.5" fill="none" stroke={stroke} strokeWidth="1.5" />
          </>
        )}

        {/* Head wireframe */}
        <polygon points="108,52 172,52 180,64 176,94 140,104 104,94 100,64" fill="#041311" fillOpacity="0.7" stroke={stroke} strokeWidth="1.6" />
        <line x1="100" y1="64" x2="180" y2="64" stroke={dimStroke} strokeWidth="0.9" />
        <line x1="140" y1="52" x2="140" y2="104" stroke={dimStroke} strokeWidth="0.9" />
        {/* Visor */}
        <rect x="112" y="68" width="56" height="14" rx="2" fill={`${stroke}22`} stroke={stroke} strokeWidth="1.3" />
        {/* Eyes / sensor nodes */}
        <line x1="120" y1="75" x2="132" y2="75" stroke="#c5fff0" strokeWidth="2.2" />
        <line x1="148" y1="75" x2="160" y2="75" stroke="#c5fff0" strokeWidth="2.2" />

        {/* Neck */}
        <rect x="128" y="102" width="24" height="12" fill="none" stroke={stroke} strokeWidth="1.2" />
        <line x1="134" y1="102" x2="134" y2="114" stroke={dimStroke} strokeWidth="1" />
        <line x1="146" y1="102" x2="146" y2="114" stroke={dimStroke} strokeWidth="1" />

        {/* Shoulders */}
        <polygon points="74,122 104,114 176,114 206,122 198,144 82,144" fill="none" stroke={stroke} strokeWidth="1.5" />
        <circle cx="84" cy="133" r="5" fill="#041311" stroke={stroke} strokeWidth="1.4" />
        <circle cx="196" cy="133" r="5" fill="#041311" stroke={stroke} strokeWidth="1.4" />

        {/* Torso / rib cage wireframe */}
        <polygon points="94,144 186,144 172,212 108,212" fill="#041311" fillOpacity="0.6" stroke={stroke} strokeWidth="1.6" />
        <line x1="94" y1="144" x2="140" y2="176" stroke={dimStroke} strokeWidth="0.9" />
        <line x1="186" y1="144" x2="140" y2="176" stroke={dimStroke} strokeWidth="0.9" />
        <line x1="108" y1="212" x2="140" y2="176" stroke={dimStroke} strokeWidth="0.9" />
        <line x1="172" y1="212" x2="140" y2="176" stroke={dimStroke} strokeWidth="0.9" />
        <line x1="102" y1="188" x2="178" y2="188" stroke={dimStroke} strokeWidth="0.9" />
        {/* Chest core reactor */}
        <polygon points="140,156 156,166 156,184 140,194 124,184 124,166" fill={`${stroke}20`} stroke={stroke} strokeWidth="1.5" />
        <circle cx="140" cy="175" r="7" fill={stroke} fillOpacity="0.55" />

        {/* Arms */}
        <polygon points="74,136 86,136 78,194 64,194" fill="none" stroke={stroke} strokeWidth="1.4" />
        <circle cx="71" cy="198" r="5" fill="#041311" stroke={stroke} strokeWidth="1.3" />
        <polygon points="62,204 78,204 74,244 58,244" fill="none" stroke={stroke} strokeWidth="1.3" />

        <polygon points="194,136 206,136 216,194 202,194" fill="none" stroke={stroke} strokeWidth="1.4" />
        <circle cx="209" cy="198" r="5" fill="#041311" stroke={stroke} strokeWidth="1.3" />
        <polygon points="202,204 218,204 222,244 206,244" fill="none" stroke={stroke} strokeWidth="1.3" />

        {/* Pelvis */}
        <polygon points="112,212 168,212 160,232 120,232" fill="none" stroke={stroke} strokeWidth="1.4" />

        {/* Legs */}
        <polygon points="114,232 134,232 130,270 110,270" fill="none" stroke={stroke} strokeWidth="1.4" />
        <circle cx="120" cy="272" r="4" fill="#041311" stroke={stroke} strokeWidth="1.2" />
        <polygon points="109,276 131,276 134,304 102,304" fill="none" stroke={stroke} strokeWidth="1.4" />

        <polygon points="146,232 166,232 170,270 150,270" fill="none" stroke={stroke} strokeWidth="1.4" />
        <circle cx="160" cy="272" r="4" fill="#041311" stroke={stroke} strokeWidth="1.2" />
        <polygon points="149,276 171,276 178,304 146,304" fill="none" stroke={stroke} strokeWidth="1.4" />

        {/* Callout leader lines */}
        <polyline points="178,72 214,60 250,60" fill="none" stroke={stroke} strokeOpacity="0.6" strokeWidth="0.9" />
        <text x="215" y="56" fill="#7cf5d5" fontSize="8" fontFamily="IBM Plex Mono, monospace">OPTICS OK</text>
        <polyline points="156,175 212,164 256,164" fill="none" stroke={stroke} strokeOpacity="0.6" strokeWidth="0.9" />
        <text x="213" y="160" fill="#7cf5d5" fontSize="8" fontFamily="IBM Plex Mono, monospace">CORE 98%</text>
        <polyline points="72,198 44,218 12,218" fill="none" stroke={stroke} strokeOpacity="0.6" strokeWidth="0.9" />
        <text x="12" y="214" fill="#7cf5d5" fontSize="8" fontFamily="IBM Plex Mono, monospace">ACTUATOR</text>
      </svg>

      {/* Bottom telemetry bar */}
      <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-[10px] border-t border-[#1ef28a]/30 pt-2 uppercase">
        <span className="text-[#3d9981]">FRAME: WIRE-V4</span>
        <span style={{ color: stroke }}>
          STATUS: {status.toUpperCase()}
        </span>
      </div>
    </div>
  );
};
