import React from 'react';
import { AlertTriangle, ArrowLeft, CheckCircle2, Play, ShieldAlert, XCircle } from 'lucide-react';
import type { Agent, ApprovalItem, Room, Task, Workflow } from '../../types/station';

interface GenericRoomViewProps {
  room: Room;
  agents: Agent[];
  tasks: Task[];
  workflows: Workflow[];
  approvals: ApprovalItem[];
  onGoMap: () => void;
  onSelectAgent: (id: string) => void;
  onApprove: (id: string, approve: boolean) => void;
  onRunCommanderSweep: () => void;
}

export const GenericRoomView: React.FC<GenericRoomViewProps> = ({
  room,
  agents,
  tasks,
  workflows,
  approvals,
  onGoMap,
  onSelectAgent,
  onApprove,
  onRunCommanderSweep,
}) => {
  const crew = agents.filter((a) => a.roomId === room.id);
  const roomTasks = tasks.filter((t) => t.roomId === room.id);
  const roomWorkflows = workflows.filter((w) => w.roomId === room.id);
  const roomApprovals =
    room.id === 'bridge'
      ? approvals.filter((a) => a.status === 'pending')
      : approvals.filter((a) => a.roomId === room.id && a.status === 'pending');

  return (
    <div className="w-full h-full flex flex-col overflow-hidden terminal-panel bg-[#041311]">
      {/* Header */}
      <div
        className="px-3 py-2 border-b flex items-center justify-between"
        style={{
          borderColor: `${room.status === 'alert' ? '#ff7a1a' : room.accent}88`,
          background: room.status === 'alert' ? 'rgba(42,20,7,0.88)' : 'rgba(8,36,31,0.88)',
        }}
      >
        <div className="flex items-center gap-2.5">
          <button onClick={onGoMap} className="terminal-btn px-2.5 py-1 text-[10px] flex items-center gap-1">
            <ArrowLeft className="w-3 h-3" />
            MAP
          </button>
          <div>
            <div
              className="text-[12px] font-bold tracking-widest uppercase flex items-center gap-1.5"
              style={{ color: room.status === 'alert' ? '#ff7a1a' : room.accent }}
            >
              {room.status === 'alert' && <AlertTriangle className="w-3.5 h-3.5 animate-pulse-alert" />}
              {room.name} // {room.code}
            </div>
            <div className="text-[9.5px] text-[#7cf5d5]/85">{room.roomFunction}</div>
          </div>
        </div>
        {room.id === 'bridge' && (
          <button onClick={onRunCommanderSweep} className="terminal-btn-active px-2.5 py-1 text-[10px] flex items-center gap-1">
            <Play className="w-3 h-3" />
            RUN AEGIS SWEEP
          </button>
        )}
      </div>

      {/* Body */}
      <div className="flex-1 overflow-y-auto p-3 space-y-3">
        {room.status === 'alert' && room.alertMessage && (
          <div className="terminal-panel-alert p-2.5 flex items-center gap-2 text-[11px] text-[#ffb075]">
            <ShieldAlert className="w-4 h-4 text-[#ff7a1a] shrink-0" />
            <span>{room.alertMessage}</span>
          </div>
        )}

        {/* Top Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          <div className="terminal-card p-2.5">
            <div className="text-[9px] text-[#3d9981]">STATUS</div>
            <div
              className="text-[14px] font-bold uppercase mt-0.5"
              style={{ color: room.status === 'alert' ? '#ff7a1a' : '#1ef28a' }}
            >
              {room.status}
            </div>
          </div>
          <div className="terminal-card p-2.5">
            <div className="text-[9px] text-[#3d9981]">CONFIDENCE</div>
            <div className="text-[14px] font-bold text-[#c5fff0] mt-0.5">{room.confidence}%</div>
          </div>
          <div className="terminal-card p-2.5">
            <div className="text-[9px] text-[#3d9981]">ASSIGNED CREW</div>
            <div className="text-[14px] font-bold text-[#7cf5d5] mt-0.5">{crew.length}</div>
          </div>
          <div className="terminal-card p-2.5">
            <div className="text-[9px] text-[#3d9981]">LIVE WORKFLOWS</div>
            <div className="text-[14px] font-bold text-[#c5fff0] mt-0.5">{roomWorkflows.length}</div>
          </div>
        </div>

        {/* Commander special panel on Bridge */}
        {room.id === 'bridge' && (
          <div className="terminal-card-accent p-3 text-[10.5px] space-y-1.5">
            <div className="font-bold text-[#1ef28a] tracking-widest uppercase">
              AEGIS COMMANDER SCHEDULE // AUTONOMOUS SUPERVISOR
            </div>
            <p className="text-[#7cf5d5]/90 leading-relaxed">
              Runs on a scheduled heartbeat (Phase 2 backend loop). Reads every room queue, assigns tasks, flags or restarts stalled agents, sets priorities, and escalates publishing, order delivery, and cost-cap decisions here for owner sign-off.
            </p>
            <div className="grid grid-cols-3 gap-2 pt-1 text-[9.5px]">
              <div className="p-1.5 bg-[#03100e] border border-[#1ef28a]/30">
                <span className="text-[#3d9981]">CADENCE: </span>
                <span className="text-[#c5fff0]">EVERY 15M (MOCK)</span>
              </div>
              <div className="p-1.5 bg-[#03100e] border border-[#1ef28a]/30">
                <span className="text-[#3d9981]">STALLED: </span>
                <span className="text-[#1ef28a]">0 AGENTS</span>
              </div>
              <div className="p-1.5 bg-[#03100e] border border-[#1ef28a]/30">
                <span className="text-[#3d9981]">ESCALATED: </span>
                <span className="text-[#ff7a1a]">{roomApprovals.length} ITEMS</span>
              </div>
            </div>
          </div>
        )}

        {/* Pending Approvals (Bridge / Publishing) */}
        {roomApprovals.length > 0 && (
          <section className="terminal-card p-2.5 space-y-2">
            <div className="text-[10.5px] font-bold tracking-widest text-[#ff7a1a] uppercase border-b border-[#ff7a1a]/30 pb-1">
              PENDING OWNER APPROVALS ({roomApprovals.length})
            </div>
            {roomApprovals.map((ap) => (
              <div key={ap.id} className="p-2 border border-[#ff7a1a]/60 bg-[#231207]/70 flex flex-wrap items-center justify-between gap-2">
                <div className="text-[10px]">
                  <div className="font-bold text-[#ffe2cc]">{ap.title}</div>
                  <div className="text-[#ffb075]/90 mt-0.5">{ap.detail}</div>
                  <div className="text-[8.5px] text-[#3d9981] mt-0.5">
                    AGENT: {ap.agentName} • IMPACT: {ap.impact}
                  </div>
                </div>
                <div className="flex gap-1.5 shrink-0">
                  <button
                    onClick={() => onApprove(ap.id, true)}
                    className="terminal-btn-active px-2.5 py-1 text-[9.5px] flex items-center gap-1"
                  >
                    <CheckCircle2 className="w-3 h-3" /> APPROVE
                  </button>
                  <button
                    onClick={() => onApprove(ap.id, false)}
                    className="terminal-btn-alert px-2.5 py-1 text-[9.5px] flex items-center gap-1"
                  >
                    <XCircle className="w-3 h-3" /> HOLD
                  </button>
                </div>
              </div>
            ))}
          </section>
        )}

        {/* Crew + Tasks */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
          <section className="terminal-card p-2.5 space-y-1.5">
            <div className="text-[10.5px] font-bold tracking-widest text-[#c5fff0] uppercase border-b border-[#1ef28a]/25 pb-1">
              ROOM CREW
            </div>
            {crew.map((a) => (
              <button
                key={a.id}
                onClick={() => onSelectAgent(a.id)}
                className="w-full text-left p-2 border border-[#1ef28a]/25 bg-[#03100e] hover:border-[#1ef28a] transition cursor-pointer"
              >
                <div className="flex items-center justify-between text-[10.5px]">
                  <span className="font-bold text-[#c5fff0]">{a.name}</span>
                  <span className="text-[9px]" style={{ color: room.accent }}>
                    {a.role}
                  </span>
                </div>
                <div className="text-[9.5px] text-[#7cf5d5]/85 mt-0.5">{a.currentTask}</div>
                <div className="flex items-center gap-2 mt-1">
                  <div className="flex-1 h-1.5 bg-[#061c18] border border-[#1ef28a]/20">
                    <div
                      className="h-full"
                      style={{
                        width: `${a.progress}%`,
                        backgroundColor: a.status === 'blocked' ? '#ff7a1a' : room.accent,
                      }}
                    />
                  </div>
                  <span className="text-[8.5px] text-[#c5fff0]">{a.progress}%</span>
                </div>
              </button>
            ))}
          </section>

          <section className="terminal-card p-2.5 space-y-1.5">
            <div className="text-[10.5px] font-bold tracking-widest text-[#c5fff0] uppercase border-b border-[#1ef28a]/25 pb-1">
              ACTIVE QUEUE & WORKFLOWS
            </div>
            {roomTasks.length === 0 && roomWorkflows.length === 0 && (
              <div className="text-[10px] text-[#3d9981] py-4 text-center">NO ACTIVE TASKS IN BAY</div>
            )}
            {roomTasks.map((t) => (
              <div key={t.id} className="p-2 border border-[#1ef28a]/25 bg-[#03100e] text-[10px]">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[#c5fff0] font-semibold">{t.title}</span>
                  <span
                    className={`text-[8.5px] uppercase px-1 border ${
                      t.status === 'blocked'
                        ? 'border-[#ff7a1a] text-[#ff7a1a]'
                        : 'border-[#1ef28a]/50 text-[#1ef28a]'
                    }`}
                  >
                    {t.status}
                  </span>
                </div>
                <div className="text-[8.5px] text-[#3d9981] mt-0.5">
                  PRIORITY {t.priority} • COST ${t.costUsd.toFixed(2)} • {t.progress}%
                </div>
              </div>
            ))}
            {roomWorkflows.map((wf) => (
              <div key={wf.id} className="p-2 border border-[#1ef28a]/20 bg-[#061b18] text-[10px] flex items-center justify-between">
                <span className="text-[#7cf5d5]">WF: {wf.name}</span>
                <span className="text-[9px] text-[#1ef28a] uppercase">{wf.status}</span>
              </div>
            ))}
          </section>
        </div>
      </div>
    </div>
  );
};
