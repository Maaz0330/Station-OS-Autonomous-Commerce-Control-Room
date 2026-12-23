import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  PlusCircle,
  Trophy,
  XCircle,
} from 'lucide-react';
import type {
  BottomTabId,
  RoomId,
  StationState,
} from '../../types/station';

interface BottomTabViewsProps {
  tab: BottomTabId;
  state: StationState;
  onGoMap: () => void;
  onSelectRoom: (id: RoomId) => void;
  onSelectAgent: (id: string) => void;
  onApprove: (id: string, approve: boolean) => void;
  onAddFiverrOrder: (item: string, amount: number) => void;
}

export const BottomTabViews: React.FC<BottomTabViewsProps> = ({
  tab,
  state,
  onGoMap,
  onSelectRoom,
  onSelectAgent,
  onApprove,
  onAddFiverrOrder,
}) => {
  const [taskFilter, setTaskFilter] = useState<'all' | 'running' | 'queued' | 'blocked' | 'done'>('all');
  const [fiverrItem, setFiverrItem] = useState('');
  const [fiverrAmount, setFiverrAmount] = useState('65');

  const handleFiverrSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const amt = parseFloat(fiverrAmount);
    if (!fiverrItem.trim() || Number.isNaN(amt) || amt <= 0) return;
    onAddFiverrOrder(fiverrItem.trim(), amt);
    setFiverrItem('');
  };

  const costToday = state.apiCosts.reduce((s, c) => s + c.costUsd, 0);

  return (
    <div className="w-full h-full flex flex-col overflow-hidden terminal-panel bg-[#041311]">
      {/* Header */}
      <div className="px-3 py-2 border-b border-[#1ef28a]/35 bg-[#07241f] flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <button onClick={onGoMap} className="terminal-btn px-2.5 py-1 text-[10px] flex items-center gap-1">
            <ArrowLeft className="w-3 h-3" />
            MAP
          </button>
          <div className="text-[12px] font-bold tracking-widest text-[#c5fff0] uppercase">
            STATION VIEW // <span className="text-[#1ef28a]">{tab.toUpperCase()}</span>
          </div>
        </div>
        <div className="text-[9.5px] text-[#3d9981] uppercase">
          SOURCE: MOCK DATABASE TABLES
        </div>
      </div>

      {/* Body */}
      <div className="flex-1 overflow-y-auto p-3">
        {tab === 'rooms' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {state.rooms.map((r) => {
              const crewCount = state.agents.filter((a) => a.roomId === r.id).length;
              return (
                <button
                  key={r.id}
                  onClick={() => onSelectRoom(r.id)}
                  className={`text-left p-3 border transition cursor-pointer ${
                    r.status === 'alert'
                      ? 'border-[#ff7a1a] bg-[#2a1407]/75'
                      : 'border-[#1ef28a]/35 bg-[#061b18] hover:border-[#1ef28a]'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold tracking-wider text-[12px]" style={{ color: r.status === 'alert' ? '#ff7a1a' : r.accent }}>
                      {r.name}
                    </span>
                    <span className="text-[9px] text-[#3d9981]">{r.code}</span>
                  </div>
                  <p className="text-[9.5px] text-[#7cf5d5]/85 mt-1 leading-snug line-clamp-2">
                    {r.roomFunction}
                  </p>
                  <div className="flex items-center justify-between mt-2 pt-1.5 border-t border-[#1ef28a]/20 text-[9.5px]">
                    <span>CREW: <b className="text-[#c5fff0]">{crewCount}</b></span>
                    <span>CONF: <b className="text-[#c5fff0]">{r.confidence}%</b></span>
                    <span className={r.status === 'alert' ? 'text-[#ff7a1a] font-bold flex items-center gap-0.5' : 'text-[#1ef28a]'}>
                      {r.status === 'alert' && <AlertTriangle className="w-3 h-3" />}
                      {r.status.toUpperCase()}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        )}

        {tab === 'agents' && (
          <div className="terminal-card overflow-x-auto">
            <table className="w-full text-left text-[10px] border-collapse">
              <thead>
                <tr className="border-b border-[#1ef28a]/35 bg-[#082621] text-[#3d9981] uppercase">
                  <th className="p-2">AGENT</th>
                  <th className="p-2">ROOM</th>
                  <th className="p-2">CLASS</th>
                  <th className="p-2">MODEL</th>
                  <th className="p-2">STATUS</th>
                  <th className="p-2">DRIFT</th>
                  <th className="p-2">LOAD</th>
                  <th className="p-2">COST</th>
                </tr>
              </thead>
              <tbody>
                {state.agents.map((a) => {
                  const rm = state.rooms.find((r) => r.id === a.roomId);
                  return (
                    <tr
                      key={a.id}
                      onClick={() => onSelectAgent(a.id)}
                      className="border-b border-[#1ef28a]/15 hover:bg-[#1ef28a]/10 cursor-pointer"
                    >
                      <td className="p-2 font-bold text-[#c5fff0]">{a.name}</td>
                      <td className="p-2" style={{ color: rm?.accent }}>{rm?.shortName}</td>
                      <td className="p-2 text-[#7cf5d5]">{a.agentClass}</td>
                      <td className="p-2 text-[#3d9981]">{a.model}</td>
                      <td className="p-2">
                        <span className={a.status === 'blocked' ? 'text-[#ff7a1a] font-bold' : 'text-[#1ef28a]'}>
                          {a.status.toUpperCase()}
                        </span>
                      </td>
                      <td className="p-2 text-[#7cf5d5]">{a.drift.toFixed(1)}%</td>
                      <td className="p-2 text-[#c5fff0]">{a.load}%</td>
                      <td className="p-2 text-[#f5b041]">${a.apiCostToday.toFixed(2)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {tab === 'tasks' && (
          <div className="space-y-2.5">
            <div className="flex flex-wrap gap-1.5">
              {(['all', 'running', 'queued', 'blocked', 'done'] as const).map((f) => (
                <button
                  key={f}
                  onClick={() => setTaskFilter(f)}
                  className={`px-2.5 py-1 text-[10px] uppercase border cursor-pointer ${
                    taskFilter === f
                      ? 'border-[#1ef28a] bg-[#1ef28a]/20 text-[#c5fff0]'
                      : 'border-[#1ef28a]/25 text-[#3d9981] hover:text-[#7cf5d5]'
                  }`}
                >
                  {f} ({state.tasks.filter((t) => f === 'all' || t.status === f).length})
                </button>
              ))}
            </div>
            <div className="space-y-1.5">
              {state.tasks
                .filter((t) => taskFilter === 'all' || t.status === taskFilter)
                .map((t) => {
                  const ag = state.agents.find((a) => a.id === t.agentId);
                  return (
                    <div
                      key={t.id}
                      className={`p-2.5 border text-[10.5px] ${
                        t.status === 'blocked'
                          ? 'border-[#ff7a1a] bg-[#2a1407]/70'
                          : 'border-[#1ef28a]/25 bg-[#061b18]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-[#c5fff0]">{t.title}</span>
                        <span className={t.status === 'blocked' ? 'text-[#ff7a1a] font-bold text-[9.5px]' : 'text-[#1ef28a] text-[9.5px]'}>
                          {t.status.toUpperCase()}
                        </span>
                      </div>
                      <div className="text-[9px] text-[#3d9981] mt-0.5">
                        OWNER: {ag?.name || t.agentId} • PRIORITY: {t.priority} • COST: ${t.costUsd.toFixed(2)} • {t.createdAt}
                      </div>
                      {t.note && <div className="text-[9.5px] text-[#ffb075] mt-1">{t.note}</div>}
                    </div>
                  );
                })}
            </div>
          </div>
        )}

        {tab === 'milestones' && (
          <div className="space-y-2.5">
            {state.milestones.map((ms) => {
              const pct = Math.min(100, Math.round((ms.progress / ms.target) * 100));
              return (
                <div
                  key={ms.id}
                  className={`p-3 border ${
                    ms.unlocked
                      ? 'border-[#1ef28a] bg-[#092b22]'
                      : 'border-[#1ef28a]/30 bg-[#061b18]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Trophy className={`w-4 h-4 ${ms.unlocked ? 'text-[#f5b041]' : 'text-[#3d9981]'}`} />
                      <span className="font-bold text-[11.5px] text-[#c5fff0]">{ms.title}</span>
                    </div>
                    <span className="text-[9.5px] text-[#1ef28a] font-bold">
                      {ms.unlocked ? 'UNLOCKED' : `+${ms.xp} XP`}
                    </span>
                  </div>
                  <p className="text-[9.5px] text-[#7cf5d5]/85 mt-1">{ms.description}</p>
                  <div className="flex items-center gap-2 mt-2">
                    <div className="flex-1 h-2 bg-[#03100e] border border-[#1ef28a]/25">
                      <div className="h-full bg-[#1ef28a]" style={{ width: `${pct}%` }} />
                    </div>
                    <span className="text-[9.5px] text-[#c5fff0] shrink-0">
                      {ms.unit === '$' ? `$${ms.progress}/$${ms.target}` : `${ms.progress}/${ms.target} ${ms.unit}`}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {tab === 'stats' && (
          <div className="space-y-3">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
              <StatBox label="TOTAL REVENUE" value={`$${state.totalRevenue.toLocaleString()}`} color="#c5fff0" />
              <StatBox label="ETSY REVENUE" value={`$${state.etsyRevenue.toLocaleString()}`} color="#f5b041" />
              <StatBox label="FIVERR REVENUE" value={`$${state.fiverrRevenue.toLocaleString()}`} color="#e879f9" />
              <StatBox
                label="API COST / CAP"
                value={`$${costToday.toFixed(2)} / $${state.dailyCostCapUsd.toFixed(2)}`}
                color={costToday > state.dailyCostCapUsd ? '#ff7a1a' : '#1ef28a'}
              />
            </div>

            <div className="terminal-card p-3">
              <div className="text-[10.5px] font-bold tracking-widest text-[#c5fff0] uppercase mb-3">
                7-DAY REVENUE BREAKDOWN (ETSY + FIVERR)
              </div>
              <div className="grid grid-cols-7 gap-2 items-end h-[180px] pt-4 border-b border-[#1ef28a]/30 pb-2">
                {state.revenueHistory.map((d) => {
                  const maxVal = 2600;
                  const etsyH = Math.max(8, ((d.etsy / maxVal) * 145));
                  const fivH = Math.max(6, ((d.fiverr / maxVal) * 145));
                  return (
                    <div key={d.day} className="flex flex-col items-center gap-1 h-full justify-end">
                      <div className="text-[8.5px] text-[#7cf5d5]">${d.etsy + d.fiverr}</div>
                      <div className="flex items-end gap-1">
                        <div className="w-4 bg-[#f5b041]/85 border border-[#f5b041]" style={{ height: `${etsyH}px` }} title={`Etsy $${d.etsy}`} />
                        <div className="w-4 bg-[#e879f9]/85 border border-[#e879f9]" style={{ height: `${fivH}px` }} title={`Fiverr $${d.fiverr}`} />
                      </div>
                      <div className="text-[9px] text-[#3d9981] font-bold">{d.day}</div>
                    </div>
                  );
                })}
              </div>
              <div className="flex gap-4 mt-2 text-[9.5px]">
                <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 bg-[#f5b041] inline-block" /> ETSY</span>
                <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 bg-[#e879f9] inline-block" /> FIVERR</span>
              </div>
            </div>
          </div>
        )}

        {tab === 'feedback' && (
          <div className="space-y-3">
            {/* Approvals Queue */}
            <section className="terminal-card p-3 space-y-2">
              <div className="text-[10.5px] font-bold tracking-widest text-[#ff7a1a] uppercase border-b border-[#ff7a1a]/30 pb-1">
                OWNER APPROVAL GATE (REQUIRED EVEN IN AUTOPILOT)
              </div>
              {state.approvals.map((ap) => (
                <div
                  key={ap.id}
                  className={`p-2.5 border flex flex-wrap items-center justify-between gap-2 ${
                    ap.status === 'pending'
                      ? 'border-[#ff7a1a]/75 bg-[#261307]/75'
                      : ap.status === 'approved'
                      ? 'border-[#1ef28a]/50 bg-[#08241d]/75'
                      : 'border-[#3d9981]/40 bg-[#041311]/75'
                  }`}
                >
                  <div className="text-[10px]">
                    <div className="font-bold text-[#c5fff0]">{ap.title}</div>
                    <div className="text-[#7cf5d5]/90 mt-0.5">{ap.detail}</div>
                    <div className="text-[8.5px] text-[#3d9981] mt-0.5">
                      FROM: {ap.agentName} • IMPACT: {ap.impact} • STATUS: {ap.status.toUpperCase()}
                    </div>
                  </div>
                  {ap.status === 'pending' ? (
                    <div className="flex gap-1.5">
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
                  ) : (
                    <span className={`text-[9.5px] font-bold uppercase ${ap.status === 'approved' ? 'text-[#1ef28a]' : 'text-[#f5b041]'}`}>
                      {ap.status}
                    </span>
                  )}
                </div>
              ))}
            </section>

            {/* Manual Fiverr Delivery / Revenue Entry */}
            <form onSubmit={handleFiverrSubmit} className="terminal-card p-3 space-y-2">
              <div className="text-[10.5px] font-bold tracking-widest text-[#e879f9] uppercase border-b border-[#e879f9]/30 pb-1">
                MANUAL FIVERR REVENUE ENTRY (OWNER UPLOAD RULE)
              </div>
              <p className="text-[9.5px] text-[#7cf5d5]/85">
                You upload Fiverr deliveries directly and record the confirmed payout here.
              </p>
              <div className="flex flex-wrap gap-2">
                <input
                  value={fiverrItem}
                  onChange={(e) => setFiverrItem(e.target.value)}
                  placeholder="Order description (e.g. Thumbnail Pack #FV-92)"
                  className="terminal-input flex-1 min-w-[220px] px-2.5 py-1.5 text-[10px]"
                />
                <input
                  type="number"
                  step="1"
                  value={fiverrAmount}
                  onChange={(e) => setFiverrAmount(e.target.value)}
                  placeholder="USD"
                  className="terminal-input w-24 px-2.5 py-1.5 text-[10px]"
                />
                <button type="submit" className="terminal-btn-active px-3 py-1.5 text-[10px] flex items-center gap-1">
                  <PlusCircle className="w-3.5 h-3.5" />
                  LOG REVENUE
                </button>
              </div>
            </form>
          </div>
        )}

        {tab === 'logs' && (
          <div className="space-y-3">
            <section className="terminal-card overflow-x-auto">
              <div className="px-3 py-2 border-b border-[#1ef28a]/30 text-[10.5px] font-bold tracking-widest text-[#c5fff0] uppercase flex justify-between">
                <span>API COST & ACTION LEDGER (api_costs)</span>
                <span className="text-[#1ef28a]">TOTAL RECORDED: ${costToday.toFixed(2)}</span>
              </div>
              <table className="w-full text-left text-[10px] border-collapse">
                <thead>
                  <tr className="border-b border-[#1ef28a]/25 bg-[#082621] text-[#3d9981] uppercase">
                    <th className="p-2">TIME</th>
                    <th className="p-2">AGENT</th>
                    <th className="p-2">PROVIDER</th>
                    <th className="p-2">ACTION</th>
                    <th className="p-2">UNITS</th>
                    <th className="p-2 text-right">COST</th>
                  </tr>
                </thead>
                <tbody>
                  {state.apiCosts.map((c) => (
                    <tr key={c.id} className="border-b border-[#1ef28a]/12">
                      <td className="p-2 text-[#3d9981]">{c.timestamp}</td>
                      <td className="p-2 text-[#c5fff0] font-semibold">{c.agentName}</td>
                      <td className="p-2 text-[#7cf5d5]">{c.provider}</td>
                      <td className="p-2 text-[#7cf5d5]/90">{c.action}</td>
                      <td className="p-2 text-[#3d9981]">{c.tokensOrUnits}</td>
                      <td className="p-2 text-right text-[#f5b041] font-bold">${c.costUsd.toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>
          </div>
        )}
      </div>
    </div>
  );
};

const StatBox: React.FC<{ label: string; value: string; color: string }> = ({ label, value, color }) => (
  <div className="terminal-card p-2.5">
    <div className="text-[9px] text-[#3d9981] uppercase">{label}</div>
    <div className="text-[16px] font-bold mt-0.5" style={{ color }}>
      {value}
    </div>
  </div>
);
