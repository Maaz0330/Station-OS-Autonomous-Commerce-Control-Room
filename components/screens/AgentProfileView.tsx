import React from 'react';
import { ArrowLeft, Cpu, ShieldCheck, Activity, Bookmark } from 'lucide-react';
import type { Agent, Room, RoomId } from '../../types/station';
import { WireframeRobot } from '../WireframeRobot';

interface AgentProfileViewProps {
  agents: Agent[];
  rooms: Room[];
  selectedAgentId: string;
  onSelectAgent: (id: string) => void;
  onSelectRoom: (id: RoomId) => void;
  onGoMap: () => void;
}

export const AgentProfileView: React.FC<AgentProfileViewProps> = ({
  agents,
  rooms,
  selectedAgentId,
  onSelectAgent,
  onSelectRoom,
  onGoMap,
}) => {
  const agent = agents.find((a) => a.id === selectedAgentId) || agents[0];
  const room = rooms.find((r) => r.id === agent.roomId);

  return (
    <div className="w-full h-full flex flex-col overflow-hidden terminal-panel bg-[#041311]">
      {/* Header bar */}
      <div className="px-3 py-2 border-b border-[#1ef28a]/35 bg-[#07241f] flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <button onClick={onGoMap} className="terminal-btn px-2.5 py-1 text-[10px] flex items-center gap-1">
            <ArrowLeft className="w-3 h-3" />
            MAP
          </button>
          <div className="text-[12px] font-bold tracking-widest text-[#c5fff0] uppercase">
            AGENT PROFILE // <span className="text-[#1ef28a]">{agent.name}</span>
          </div>
        </div>
        <button
          onClick={() => onSelectRoom(agent.roomId)}
          className="terminal-btn px-2.5 py-1 text-[10px]"
        >
          OPEN {room?.name || agent.roomId.toUpperCase()}
        </button>
      </div>

      {/* Body: Left agent list | Middle dossier | Right wireframe robot */}
      <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-[190px_1fr_300px] gap-2.5 p-2.5 overflow-hidden">
        {/* Left agent list */}
        <div className="terminal-card overflow-y-auto p-1.5 space-y-1">
          <div className="text-[9px] text-[#3d9981] uppercase tracking-widest px-1 pb-1 border-b border-[#1ef28a]/20">
            CREW INDEX ({agents.length})
          </div>
          {agents.map((a) => (
            <button
              key={a.id}
              onClick={() => onSelectAgent(a.id)}
              className={`w-full text-left px-2 py-1 text-[10px] border transition cursor-pointer flex items-center justify-between ${
                a.id === agent.id
                  ? 'border-[#1ef28a] bg-[#1ef28a]/20 text-[#c5fff0]'
                  : 'border-transparent hover:border-[#1ef28a]/40 text-[#7cf5d5]'
              }`}
            >
              <span className="font-semibold tracking-wider">{a.name}</span>
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  a.status === 'blocked'
                    ? 'bg-[#ff7a1a]'
                    : a.status === 'active'
                    ? 'bg-[#1ef28a]'
                    : a.status === 'working'
                    ? 'bg-[#7cf5d5]'
                    : 'bg-[#3d9981]'
                }`}
              />
            </button>
          ))}
        </div>

        {/* Center details */}
        <div className="overflow-y-auto space-y-2.5 pr-1">
          <div className="terminal-card-accent p-3">
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="text-[20px] font-bold tracking-[0.16em] text-[#c5fff0] terminal-glow">
                  {agent.name}
                </div>
                <div className="text-[11px] text-[#1ef28a] uppercase tracking-widest mt-0.5">
                  {agent.role} // {agent.agentClass}
                </div>
              </div>
              <span
                className={`px-2 py-0.5 text-[10px] font-bold uppercase border ${
                  agent.status === 'blocked'
                    ? 'border-[#ff7a1a] bg-[#2c1507] text-[#ff7a1a]'
                    : 'border-[#1ef28a] bg-[#0a3025] text-[#1ef28a]'
                }`}
              >
                {agent.status}
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mt-3 text-[10px]">
              <InfoCell label="CLASS" value={agent.agentClass} />
              <InfoCell label="MODEL" value={agent.model} icon={<Cpu className="w-3 h-3" />} />
              <InfoCell label="ROOM" value={room?.name || agent.roomId} />
              <InfoCell label="DRIFT %" value={`${agent.drift.toFixed(1)}%`} warn={agent.drift > 3} />
              <InfoCell label="LOAD" value={`${agent.load}%`} />
              <InfoCell label="COST TODAY" value={`$${agent.apiCostToday.toFixed(2)}`} />
            </div>
          </div>

          <div className="terminal-card p-3 space-y-2 text-[11px]">
            <div>
              <div className="text-[9.5px] text-[#3d9981] uppercase tracking-widest mb-0.5">
                ROOM FUNCTION
              </div>
              <div className="text-[#7cf5d5] leading-relaxed">{room?.roomFunction}</div>
            </div>

            <div className="border-t border-[#1ef28a]/20 pt-2">
              <div className="text-[9.5px] text-[#3d9981] uppercase tracking-widest mb-0.5 flex items-center gap-1">
                <Activity className="w-3 h-3 text-[#1ef28a]" />
                CURRENT ASSIGNMENT
              </div>
              <div className="text-[#c5fff0] font-semibold">{agent.currentTask}</div>
              <div className="mt-1.5 flex items-center gap-2">
                <div className="flex-1 h-2 bg-[#03100e] border border-[#1ef28a]/35 overflow-hidden">
                  <div
                    className="h-full"
                    style={{
                      width: `${agent.progress}%`,
                      backgroundColor: agent.status === 'blocked' ? '#ff7a1a' : '#1ef28a',
                    }}
                  />
                </div>
                <span className="text-[10px] text-[#1ef28a] font-bold">{agent.progress}%</span>
              </div>
            </div>

            <div className="border-t border-[#1ef28a]/20 pt-2">
              <div className="text-[9.5px] text-[#3d9981] uppercase tracking-widest mb-0.5 flex items-center gap-1">
                <ShieldCheck className="w-3 h-3 text-[#1ef28a]" />
                MISSION STATEMENT
              </div>
              <div className="text-[#7cf5d5] italic leading-relaxed">“{agent.missionStatement}”</div>
            </div>

            <div className="border-t border-[#1ef28a]/20 pt-2">
              <div className="text-[9.5px] text-[#3d9981] uppercase tracking-widest mb-0.5 flex items-center gap-1">
                <Bookmark className="w-3 h-3 text-[#f5b041]" />
                MEMORY NOTE
              </div>
              <div className="p-2 bg-[#03100e] border border-[#1ef28a]/30 text-[#c5fff0] text-[10.5px]">
                {agent.memoryNote}
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 pt-1">
              <div className="p-2 bg-[#03100e] border border-[#1ef28a]/25 text-center">
                <div className="text-[9px] text-[#3d9981]">COMPLETED</div>
                <div className="text-[14px] font-bold text-[#c5fff0]">{agent.tasksCompleted}</div>
              </div>
              <div className="p-2 bg-[#03100e] border border-[#1ef28a]/25 text-center">
                <div className="text-[9px] text-[#3d9981]">DRIFT CHECK</div>
                <div className="text-[14px] font-bold text-[#1ef28a]">
                  {agent.drift < 3 ? 'HEALTHY' : 'REVIEW'}
                </div>
              </div>
              <div className="p-2 bg-[#03100e] border border-[#1ef28a]/25 text-center">
                <div className="text-[9px] text-[#3d9981]">ADAPTER</div>
                <div className="text-[14px] font-bold text-[#7cf5d5]">HERMES</div>
              </div>
            </div>
          </div>
        </div>

        {/* Right glowing wireframe robot */}
        <div className="h-full min-h-[320px]">
          <WireframeRobot agentClass={agent.agentClass} name={agent.name} status={agent.status} />
        </div>
      </div>
    </div>
  );
};

const InfoCell: React.FC<{
  label: string;
  value: string;
  icon?: React.ReactNode;
  warn?: boolean;
}> = ({ label, value, icon, warn }) => (
  <div className="p-2 bg-[#03100e] border border-[#1ef28a]/25">
    <div className="text-[8.5px] text-[#3d9981] uppercase tracking-wider flex items-center gap-1">
      {icon}
      {label}
    </div>
    <div className={`text-[11px] font-semibold mt-0.5 truncate ${warn ? 'text-[#ff7a1a]' : 'text-[#c5fff0]'}`}>
      {value}
    </div>
  </div>
);
