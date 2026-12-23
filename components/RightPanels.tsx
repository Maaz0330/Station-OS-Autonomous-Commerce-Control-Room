import React, { useEffect, useRef, useState } from 'react';
import { MessageSquare, Radio, Send, Target, CheckCircle2 } from 'lucide-react';
import type {
  Agent,
  ChatMessage,
  DailyObjective,
  Mission,
  StationEvent,
} from '../types/station';

interface RightPanelsProps {
  events: StationEvent[];
  missions: Mission[];
  objectives: DailyObjective[];
  messages: ChatMessage[];
  agents: Agent[];
  onSendMessage: (text: string) => void;
}

export const RightPanels: React.FC<RightPanelsProps> = ({
  events,
  missions,
  objectives,
  messages,
  agents,
  onSendMessage,
}) => {
  const [missionTab, setMissionTab] = useState<'active' | 'waiting' | 'done'>('active');
  const [chatInput, setChatInput] = useState('');
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length]);

  const filteredMissions = missions.filter((m) => m.status === missionTab);

  const handleChatSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = chatInput.trim();
    if (!trimmed) return;
    onSendMessage(trimmed);
    setChatInput('');
  };

  return (
    <aside className="w-[320px] shrink-0 h-full flex flex-col gap-2 overflow-hidden">
      {/* 1. Operations Feed */}
      <section className="flex-[1.05] min-h-0 terminal-panel flex flex-col overflow-hidden">
        <div className="px-2.5 py-1.5 border-b border-[#1ef28a]/35 bg-[#082621]/80 flex items-center justify-between">
          <span className="text-[10.5px] font-bold tracking-widest text-[#c5fff0] uppercase flex items-center gap-1.5">
            <Radio className="w-3 h-3 text-[#1ef28a]" />
            OPERATIONS FEED
          </span>
          <span className="text-[9px] text-[#1ef28a]">LIVE</span>
        </div>
        <div className="flex-1 overflow-y-auto p-1.5 space-y-1">
          {events.map((ev) => {
            const levelColor =
              ev.level === 'alert'
                ? 'text-[#ff7a1a]'
                : ev.level === 'warn'
                ? 'text-[#f5b041]'
                : ev.level === 'ok'
                ? 'text-[#1ef28a]'
                : 'text-[#7cf5d5]';
            return (
              <div
                key={ev.id}
                className="text-[9.5px] leading-snug border-b border-[#1ef28a]/12 pb-1 px-1"
              >
                <div className="flex items-center justify-between text-[8.5px]">
                  <span className="text-[#3d9981]">{ev.timestamp}</span>
                  <span className={`font-bold ${levelColor}`}>{ev.agentName}</span>
                </div>
                <div className={ev.level === 'alert' ? 'text-[#ffb075]' : 'text-[#7cf5d5]/90'}>
                  {ev.message}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 2. Mission Control */}
      <section className="flex-[1.05] min-h-0 terminal-panel flex flex-col overflow-hidden">
        <div className="px-2.5 py-1.5 border-b border-[#1ef28a]/35 bg-[#082621]/80 flex items-center justify-between">
          <span className="text-[10.5px] font-bold tracking-widest text-[#c5fff0] uppercase flex items-center gap-1.5">
            <Target className="w-3 h-3 text-[#1ef28a]" />
            MISSION CONTROL
          </span>
          <span className="text-[9px] text-[#3d9981]">{missions.length} TOTAL</span>
        </div>

        <div className="grid grid-cols-3 gap-1 p-1.5 border-b border-[#1ef28a]/20">
          {(['active', 'waiting', 'done'] as const).map((t) => {
            const count = missions.filter((m) => m.status === t).length;
            return (
              <button
                key={t}
                onClick={() => setMissionTab(t)}
                className={`py-0.5 text-[9px] uppercase tracking-wider border cursor-pointer transition ${
                  missionTab === t
                    ? 'border-[#1ef28a] bg-[#1ef28a]/20 text-[#c5fff0]'
                    : 'border-[#1ef28a]/25 bg-[#041311] text-[#3d9981] hover:text-[#7cf5d5]'
                }`}
              >
                {t} ({count})
              </button>
            );
          })}
        </div>

        <div className="flex-1 overflow-y-auto p-1.5 space-y-1.5">
          {filteredMissions.map((m) => {
            const owner = agents.find((a) => a.id === m.ownerId);
            return (
              <div key={m.id} className="terminal-card p-1.5">
                <div className="flex items-start justify-between gap-1 text-[10px]">
                  <span className="text-[#c5fff0] font-semibold leading-tight">{m.title}</span>
                  <span
                    className={`text-[8px] px-1 border shrink-0 ${
                      m.priority === 'HIGH'
                        ? 'border-[#ff7a1a] text-[#ff7a1a]'
                        : 'border-[#1ef28a]/40 text-[#7cf5d5]'
                    }`}
                  >
                    {m.eta}
                  </span>
                </div>
                <div className="flex items-center justify-between text-[8.5px] text-[#3d9981] mt-1">
                  <span>OWNER: {owner?.name || m.ownerId.toUpperCase()}</span>
                  <span className="text-[#7cf5d5]">{m.progress}%</span>
                </div>
                <div className="w-full h-1 bg-[#03100e] mt-0.5 overflow-hidden border border-[#1ef28a]/20">
                  <div
                    className="h-full"
                    style={{
                      width: `${m.progress}%`,
                      backgroundColor: m.status === 'waiting' ? '#ff7a1a' : '#1ef28a',
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 3. Daily Objectives */}
      <section className="shrink-0 terminal-panel flex flex-col overflow-hidden">
        <div className="px-2.5 py-1.5 border-b border-[#1ef28a]/35 bg-[#082621]/80 flex items-center justify-between">
          <span className="text-[10.5px] font-bold tracking-widest text-[#c5fff0] uppercase flex items-center gap-1.5">
            <CheckCircle2 className="w-3 h-3 text-[#1ef28a]" />
            DAILY OBJECTIVES
          </span>
          <span className="text-[9px] text-[#1ef28a]">3 GOALS</span>
        </div>
        <div className="p-1.5 space-y-1.5">
          {objectives.map((obj) => {
            const pct =
              obj.unit === '$'
                ? Math.min(100, Math.round((obj.current / obj.target) * 100))
                : Math.min(100, Math.round((obj.current / obj.target) * 100));
            return (
              <div key={obj.id} className="terminal-card p-1.5">
                <div className="flex items-center justify-between text-[9.5px]">
                  <span className="text-[#c5fff0] truncate">{obj.title}</span>
                  <span className="text-[#1ef28a] text-[8.5px] shrink-0 ml-1">+{obj.xpReward}XP</span>
                </div>
                <div className="flex items-center gap-1.5 mt-1">
                  <div className="flex-1 h-1.5 bg-[#03100e] border border-[#1ef28a]/25 overflow-hidden">
                    <div
                      className="h-full bg-[#7cf5d5]"
                      style={{
                        width: `${pct}%`,
                        backgroundColor: obj.unit === '$' ? '#1ef28a' : '#7cf5d5',
                      }}
                    />
                  </div>
                  <span className="text-[8.5px] text-[#7cf5d5] shrink-0">
                    {obj.unit === '$' ? `$${obj.current.toFixed(2)}/$${obj.target}` : `${obj.current}/${obj.target}`}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 4. Station Groupchat */}
      <section className="flex-[1.2] min-h-0 terminal-panel flex flex-col overflow-hidden">
        <div className="px-2.5 py-1.5 border-b border-[#1ef28a]/35 bg-[#082621]/80 flex items-center justify-between">
          <span className="text-[10.5px] font-bold tracking-widest text-[#c5fff0] uppercase flex items-center gap-1.5">
            <MessageSquare className="w-3 h-3 text-[#1ef28a]" />
            STATION GROUPCHAT
          </span>
          <span className="text-[9px] text-[#3d9981]">COMMS BUS</span>
        </div>

        <div className="flex-1 overflow-y-auto p-1.5 space-y-1.5">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`p-1.5 text-[9.5px] leading-snug border ${
                msg.isUser
                  ? 'border-[#1ef28a]/70 bg-[#0d352a]/85 ml-4'
                  : msg.tone === 'alert'
                  ? 'border-[#ff7a1a]/75 bg-[#291408]/80'
                  : msg.tone === 'command'
                  ? 'border-[#1ef28a]/45 bg-[#08241f]/85'
                  : 'border-[#1ef28a]/20 bg-[#051815]/80'
              }`}
            >
              <div className="flex items-center justify-between text-[8.5px] mb-0.5">
                <span
                  className={`font-bold tracking-wider ${
                    msg.isUser
                      ? 'text-[#1ef28a]'
                      : msg.tone === 'alert'
                      ? 'text-[#ff7a1a]'
                      : 'text-[#c5fff0]'
                  }`}
                >
                  {msg.sender}
                </span>
                <span className="text-[#3d9981]">{msg.timestamp}</span>
              </div>
              <div className="text-[#7cf5d5]/95">{msg.text}</div>
            </div>
          ))}
          <div ref={chatEndRef} />
        </div>

        <form onSubmit={handleChatSubmit} className="p-1.5 border-t border-[#1ef28a]/30 flex gap-1">
          <input
            value={chatInput}
            onChange={(e) => setChatInput(e.target.value)}
            placeholder="Message station crew..."
            className="terminal-input flex-1 px-2 py-1 text-[10px]"
          />
          <button type="submit" className="terminal-btn px-2 py-1 flex items-center" title="Send">
            <Send className="w-3 h-3" />
          </button>
        </form>
      </section>
    </aside>
  );
};
