import React, { useMemo, useState } from 'react';
import { Search, Users } from 'lucide-react';
import type { Agent, AgentStatus, Room } from '../types/station';

interface LeftRosterProps {
  agents: Agent[];
  rooms: Room[];
  selectedAgentId?: string;
  onSelectAgent: (agentId: string) => void;
}

const STATUS_DOT: Record<AgentStatus, string> = {
  active: 'bg-[#1ef28a] shadow-[0_0_6px_rgba(30,242,138,0.8)]',
  working: 'bg-[#7cf5d5]',
  waiting: 'bg-[#f5b041]',
  blocked: 'bg-[#ff7a1a] animate-pulse-alert',
  idle: 'bg-[#3d9981]/60',
};

export const LeftRoster: React.FC<LeftRosterProps> = ({
  agents,
  rooms,
  selectedAgentId,
  onSelectAgent,
}) => {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<'all' | 'active' | 'blocked'>('all');

  const roomNameMap = useMemo(() => {
    const m = new Map<string, Room>();
    rooms.forEach((r) => m.set(r.id, r));
    return m;
  }, [rooms]);

  const filtered = useMemo(() => {
    return agents.filter((a) => {
      if (filter === 'active' && a.status !== 'active' && a.status !== 'working') return false;
      if (filter === 'blocked' && a.status !== 'blocked' && a.status !== 'waiting') return false;
      if (query.trim()) {
        const q = query.toLowerCase();
        const rName = roomNameMap.get(a.roomId)?.name.toLowerCase() || '';
        return (
          a.name.toLowerCase().includes(q) ||
          rName.includes(q) ||
          a.currentTask.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [agents, filter, query, roomNameMap]);

  return (
    <aside className="w-[262px] shrink-0 h-full terminal-panel flex flex-col overflow-hidden">
      {/* Header */}
      <div className="px-2.5 py-2 border-b border-[#1ef28a]/35 flex items-center justify-between bg-[#082621]/80">
        <div className="flex items-center gap-1.5 text-[11px] font-bold tracking-widest text-[#c5fff0] uppercase">
          <Users className="w-3.5 h-3.5 text-[#1ef28a]" />
          AGENT ROSTER
        </div>
        <span className="px-1.5 py-0.5 text-[10px] font-bold bg-[#1ef28a]/15 border border-[#1ef28a]/60 text-[#1ef28a]">
          {agents.length}
        </span>
      </div>

      {/* Filter + Search */}
      <div className="p-2 border-b border-[#1ef28a]/25 space-y-1.5">
        <div className="relative">
          <Search className="w-3 h-3 text-[#3d9981] absolute left-2 top-1/2 -translate-y-1/2" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter crew..."
            className="terminal-input w-full pl-6 pr-2 py-1 text-[10px]"
          />
        </div>
        <div className="grid grid-cols-3 gap-1 text-[9px]">
          {(['all', 'active', 'blocked'] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`py-0.5 uppercase tracking-wider border cursor-pointer transition ${
                filter === f
                  ? 'border-[#1ef28a] bg-[#1ef28a]/20 text-[#c5fff0]'
                  : 'border-[#1ef28a]/25 bg-[#041311] text-[#3d9981] hover:text-[#7cf5d5]'
              }`}
            >
              {f === 'blocked' ? 'WARN' : f}
            </button>
          ))}
        </div>
      </div>

      {/* Scrollable Agent List */}
      <div className="flex-1 overflow-y-auto p-1.5 space-y-1">
        {filtered.map((agent) => {
          const room = roomNameMap.get(agent.roomId);
          const isSelected = selectedAgentId === agent.id;
          return (
            <button
              key={agent.id}
              onClick={() => onSelectAgent(agent.id)}
              className={`w-full text-left p-1.5 border transition cursor-pointer ${
                isSelected
                  ? 'border-[#1ef28a] bg-[#1ef28a]/15 shadow-[0_0_8px_rgba(30,242,138,0.2)]'
                  : agent.status === 'blocked'
                  ? 'border-[#ff7a1a]/75 bg-[#291408]/60 hover:bg-[#331a0b]/80'
                  : 'border-[#1ef28a]/20 bg-[#051815]/80 hover:border-[#1ef28a]/65 hover:bg-[#092722]/90'
              }`}
            >
              <div className="flex items-center justify-between gap-1">
                <div className="flex items-center gap-1.5 min-w-0">
                  <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${STATUS_DOT[agent.status]}`} />
                  <span
                    className={`text-[11px] font-bold tracking-wider truncate ${
                      agent.status === 'blocked' ? 'text-[#ff7a1a]' : 'text-[#c5fff0]'
                    }`}
                  >
                    {agent.name}
                  </span>
                </div>
                <span
                  className="text-[8.5px] uppercase tracking-wider px-1 border shrink-0"
                  style={{
                    color: room?.accent || '#7cf5d5',
                    borderColor: `${room?.accent || '#1ef28a'}55`,
                  }}
                >
                  {room?.shortName || agent.roomId}
                </span>
              </div>

              <div className="text-[9.5px] text-[#7cf5d5]/85 truncate mt-0.5 leading-tight">
                {agent.currentTask}
              </div>

              <div className="mt-1 flex items-center gap-1.5">
                <div className="flex-1 h-1 bg-[#03100e] overflow-hidden border border-[#1ef28a]/20">
                  <div
                    className="h-full transition-all duration-300"
                    style={{
                      width: `${agent.progress}%`,
                      backgroundColor: agent.status === 'blocked' ? '#ff7a1a' : room?.accent || '#1ef28a',
                    }}
                  />
                </div>
                <span className="text-[8.5px] text-[#3d9981] w-7 text-right shrink-0">
                  {agent.progress}%
                </span>
              </div>
            </button>
          );
        })}
        {filtered.length === 0 && (
          <div className="text-center text-[10px] text-[#3d9981] py-6">NO MATCHING CREW</div>
        )}
      </div>
    </aside>
  );
};
