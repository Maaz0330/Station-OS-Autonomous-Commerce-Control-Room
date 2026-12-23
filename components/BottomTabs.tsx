import React from 'react';
import {
  BarChart3,
  Bot,
  CheckSquare,
  FileText,
  LayoutGrid,
  Map,
  MessageSquareWarning,
  Trophy,
} from 'lucide-react';
import type { BottomTabId, CenterView } from '../types/station';

interface BottomTabsProps {
  centerView: CenterView;
  pendingApprovals: number;
  onSelectTab: (tab: BottomTabId) => void;
  onGoMap: () => void;
}

const TABS: Array<{ id: BottomTabId; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: 'rooms', label: 'ROOMS', icon: LayoutGrid },
  { id: 'agents', label: 'AGENTS', icon: Bot },
  { id: 'tasks', label: 'TASKS', icon: CheckSquare },
  { id: 'milestones', label: 'MILESTONES', icon: Trophy },
  { id: 'stats', label: 'STATS', icon: BarChart3 },
  { id: 'feedback', label: 'FEEDBACK', icon: MessageSquareWarning },
  { id: 'logs', label: 'LOGS', icon: FileText },
];

export const BottomTabs: React.FC<BottomTabsProps> = ({
  centerView,
  pendingApprovals,
  onSelectTab,
  onGoMap,
}) => {
  return (
    <nav className="h-[40px] shrink-0 terminal-panel px-2 flex items-center justify-between gap-2 z-20">
      <div className="flex items-center gap-1.5 overflow-x-auto">
        <button
          onClick={onGoMap}
          className={`px-3 py-1 text-[10.5px] font-bold tracking-widest uppercase flex items-center gap-1.5 border transition cursor-pointer shrink-0 ${
            centerView.type === 'map'
              ? 'border-[#1ef28a] bg-[#1ef28a]/25 text-[#c5fff0] shadow-[0_0_10px_rgba(30,242,138,0.3)]'
              : 'border-[#1ef28a]/40 bg-[#06201c] text-[#7cf5d5] hover:border-[#1ef28a]'
          }`}
        >
          <Map className="w-3.5 h-3.5" />
          MAP
        </button>

        <div className="h-5 w-px bg-[#1ef28a]/25 mx-0.5 shrink-0" />

        {TABS.map(({ id, label, icon: Icon }) => {
          const active = centerView.type === 'tab' && centerView.tab === id;
          return (
            <button
              key={id}
              onClick={() => onSelectTab(id)}
              className={`px-3 py-1 text-[10.5px] font-semibold tracking-widest uppercase flex items-center gap-1.5 border transition cursor-pointer shrink-0 ${
                active
                  ? 'border-[#1ef28a] bg-[#1ef28a]/22 text-[#c5fff0] shadow-[0_0_10px_rgba(30,242,138,0.28)]'
                  : 'border-transparent text-[#7cf5d5]/85 hover:border-[#1ef28a]/45 hover:bg-[#092822]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {label}
              {id === 'feedback' && pendingApprovals > 0 && (
                <span className="ml-0.5 px-1 text-[8.5px] bg-[#ff7a1a] text-[#041311] font-bold">
                  {pendingApprovals}
                </span>
              )}
            </button>
          );
        })}
      </div>

      <div className="hidden lg:flex items-center gap-3 text-[9.5px] text-[#3d9981] uppercase tracking-wider shrink-0 pr-1">
        <span>DB: MOCK SQLITE</span>
        <span>RUNTIME: HERMES ADAPTER</span>
        <span className="text-[#1ef28a]">NO-SCRAPE GUARD: ON</span>
      </div>
    </nav>
  );
};
