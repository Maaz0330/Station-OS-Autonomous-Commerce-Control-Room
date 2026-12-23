import React from 'react';
import { Activity, Cpu, ShieldAlert, Zap } from 'lucide-react';
import type { StationMode } from '../types/station';

interface TopBarProps {
  online: boolean;
  simulation: boolean;
  totalRevenue: number;
  etsyRevenue: number;
  fiverrRevenue: number;
  opsCount: number;
  mode: StationMode;
  morale: number;
  level: number;
  xp: number;
  xpToNext: number;
  pendingApprovals: number;
  onToggleMode: () => void;
  onGoMap: () => void;
  onOpenApprovals: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  online,
  simulation,
  totalRevenue,
  etsyRevenue,
  fiverrRevenue,
  opsCount,
  mode,
  morale,
  level,
  xp,
  xpToNext,
  pendingApprovals,
  onToggleMode,
  onGoMap,
  onOpenApprovals,
}) => {
  const xpPct = Math.min(100, Math.round((xp / xpToNext) * 100));

  return (
    <header className="h-[56px] shrink-0 terminal-panel px-3 flex items-center justify-between gap-2 z-20">
      {/* Left: Logo + ONLINE + SIMULATION */}
      <div className="flex items-center gap-2.5 shrink-0">
        <button
          onClick={onGoMap}
          className="flex items-center gap-2 cursor-pointer group"
          title="Return to Station Map"
        >
          <div className="w-8 h-8 border border-[#1ef28a] bg-[#082b23] flex items-center justify-center shadow-[0_0_10px_rgba(30,242,138,0.28)] group-hover:bg-[#1ef28a]/20 transition">
            <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="#1EF28A" strokeWidth="1.8">
              <polygon points="12,2 21,7 21,17 12,22 3,17 3,7" />
              <circle cx="12" cy="12" r="3" fill="#7CF5D5" fillOpacity="0.6" />
              <line x1="12" y1="2" x2="12" y2="9" />
              <line x1="12" y1="15" x2="12" y2="22" />
            </svg>
          </div>
          <div className="text-left leading-none">
            <div className="text-[15px] font-bold tracking-[0.18em] text-[#c5fff0] terminal-glow">
              STATION-OS
            </div>
            <div className="text-[8.5px] tracking-[0.24em] text-[#3d9981] uppercase mt-0.5">
              CTRL DECK v1.0
            </div>
          </div>
        </button>

        <div className="h-6 w-px bg-[#1ef28a]/25 mx-0.5" />

        <div className="flex items-center gap-1.5 px-2 py-0.5 border border-[#1ef28a]/70 bg-[#0b3328] text-[10px] font-semibold tracking-widest text-[#1ef28a]">
          <span className={`w-1.5 h-1.5 rounded-full ${online ? 'bg-[#1ef28a] animate-pulse' : 'bg-[#ff7a1a]'}`} />
          {online ? 'ONLINE' : 'OFFLINE'}
        </div>

        {simulation && (
          <div
            className="px-2 py-0.5 border border-[#ff7a1a]/80 bg-[#2a1507] text-[10px] font-semibold tracking-widest text-[#ff7a1a]"
            title="Mock data & simulated provider adapters active"
          >
            SIMULATION
          </div>
        )}
      </div>

      {/* Middle: Revenue + OPS */}
      <div className="hidden xl:flex items-center gap-2 shrink-0">
        <MetricPill label="TOTAL REV" value={`$${totalRevenue.toLocaleString()}`} accent="bright" />
        <MetricPill label="ETSY REV" value={`$${etsyRevenue.toLocaleString()}`} accent="amber" />
        <MetricPill label="FIVERR REV" value={`$${fiverrRevenue.toLocaleString()}`} accent="magenta" />
        <MetricPill
          label="OPS"
          value={String(opsCount).padStart(2, '0')}
          icon={<Activity className="w-3 h-3 text-[#1ef28a]" />}
          accent="green"
        />
      </div>

      {/* Right: Alerts + Mode + Morale + Level/XP */}
      <div className="flex items-center gap-2 shrink-0">
        {pendingApprovals > 0 && (
          <button
            onClick={onOpenApprovals}
            className="terminal-btn-alert px-2 py-1 text-[10px] font-semibold flex items-center gap-1.5"
            title="Open Approval Queue"
          >
            <ShieldAlert className="w-3.5 h-3.5" />
            <span>{pendingApprovals} WAIT</span>
          </button>
        )}

        <button
          onClick={onToggleMode}
          className={`px-2.5 py-1 text-[10px] font-bold tracking-widest flex items-center gap-1.5 transition cursor-pointer border ${
            mode === 'AUTOPILOT'
              ? 'border-[#1ef28a] bg-[#1ef28a]/20 text-[#c5fff0] shadow-[0_0_12px_rgba(30,242,138,0.3)]'
              : 'border-[#3d9981] bg-[#07211d] text-[#7cf5d5] hover:border-[#1ef28a]'
          }`}
          title="Toggle Manual / Autopilot (Publish, Deliver & Cost Cap always require approval)"
        >
          {mode === 'AUTOPILOT' ? <Zap className="w-3 h-3 text-[#1ef28a]" /> : <Cpu className="w-3 h-3" />}
          <span>MODE: {mode}</span>
        </button>

        <div className="terminal-card px-2.5 py-1 flex flex-col justify-center min-w-[78px]">
          <div className="flex items-center justify-between text-[8.5px] tracking-wider text-[#3d9981]">
            <span>MORALE</span>
            <span className="text-[#c5fff0] font-bold">{morale}%</span>
          </div>
          <div className="w-full h-1.5 bg-[#03100e] border border-[#1ef28a]/30 mt-0.5 overflow-hidden">
            <div className="h-full bg-[#1ef28a]" style={{ width: `${morale}%` }} />
          </div>
        </div>

        <div className="terminal-card px-2.5 py-1 flex flex-col justify-center min-w-[126px]">
          <div className="flex items-center justify-between text-[8.5px] tracking-wider">
            <span className="text-[#1ef28a] font-bold">LVL {String(level).padStart(2, '0')}</span>
            <span className="text-[#7cf5d5]">
              {xp}/{xpToNext} XP
            </span>
          </div>
          <div className="w-full h-1.5 bg-[#03100e] border border-[#1ef28a]/40 mt-0.5 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-[#1ef28a] to-[#7cf5d5] shadow-[0_0_6px_rgba(30,242,138,0.65)]"
              style={{ width: `${xpPct}%` }}
            />
          </div>
        </div>
      </div>
    </header>
  );
};

interface MetricPillProps {
  label: string;
  value: string;
  accent: 'bright' | 'amber' | 'magenta' | 'green';
  icon?: React.ReactNode;
}

const MetricPill: React.FC<MetricPillProps> = ({ label, value, accent, icon }) => {
  const colorMap = {
    bright: 'text-[#c5fff0]',
    amber: 'text-[#f5b041]',
    magenta: 'text-[#f0abfc]',
    green: 'text-[#1ef28a]',
  };
  return (
    <div className="terminal-card px-2.5 py-1 flex flex-col justify-center min-w-[84px]">
      <span className="text-[8.5px] tracking-widest text-[#3d9981] uppercase flex items-center gap-1">
        {icon}
        {label}
      </span>
      <span className={`text-[13px] font-bold leading-tight ${colorMap[accent]} terminal-glow-mint`}>
        {value}
      </span>
    </div>
  );
};
