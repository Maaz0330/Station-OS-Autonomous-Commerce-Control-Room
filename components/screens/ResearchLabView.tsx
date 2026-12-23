import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, Compass, Send, ShieldAlert } from 'lucide-react';
import type { ResearchTopic, ResearchTopicId } from '../../types/station';

interface ResearchLabViewProps {
  topics: ResearchTopic[];
  onGoMap: () => void;
  onDirective: (topicLabel: string, directive: string) => void;
  onHandoff: (topicLabel: string, targetFactory: string) => void;
  onAction: (action: string, topicLabel: string) => void;
}

const HANDOFF_TARGETS = [
  'Factory 1 — Etsy (Floral & Cozy)',
  'Factory 1 — Etsy (Funny Candles)',
  'Factory 1 — Etsy (Custom Portraits)',
  'Factory 2 — Thumbnails',
  'Factory 2 — Game Assets',
  'Factory 2 — Software',
];

export const ResearchLabView: React.FC<ResearchLabViewProps> = ({
  topics,
  onGoMap,
  onDirective,
  onHandoff,
  onAction,
}) => {
  const [selectedId, setSelectedId] = useState<ResearchTopicId>('etsy');
  const [directive, setDirective] = useState('');
  const [handoffTarget, setHandoffTarget] = useState(HANDOFF_TARGETS[0]);

  const topic = topics.find((t) => t.id === selectedId) || topics[0];

  const handleDirectiveSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!directive.trim()) return;
    onDirective(topic.label, directive.trim());
    setDirective('');
  };

  return (
    <div className="w-full h-full flex flex-col overflow-hidden terminal-panel bg-[#041311]">
      {/* Header */}
      <div className="px-3 py-2 border-b border-[#38bdf8]/50 bg-[#061c2a] flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <button onClick={onGoMap} className="terminal-btn px-2.5 py-1 text-[10px] flex items-center gap-1">
            <ArrowLeft className="w-3 h-3" />
            MAP
          </button>
          <div>
            <div className="text-[12px] font-bold tracking-widest text-[#38bdf8] uppercase">
              RESEARCH LAB // SIGNAL INTELLIGENCE
            </div>
            <div className="text-[9px] text-[#7cf5d5]/80 uppercase tracking-wider">
              NOVA • ORACLE • ARBITER // ZERO-SCRAPE COMPLIANT MODE
            </div>
          </div>
        </div>
        <span className="px-2 py-0.5 text-[9.5px] border border-[#38bdf8]/70 text-[#7dd3fc] bg-[#09293d]">
          RM-02 // BLUE BAY
        </span>
      </div>

      {/* Body */}
      <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-[185px_1fr] gap-2.5 p-2.5 overflow-hidden">
        {/* Left Topic Menu */}
        <div className="terminal-card p-2 flex flex-col gap-1 overflow-y-auto">
          <div className="text-[9px] text-[#3d9981] uppercase tracking-widest pb-1 mb-1 border-b border-[#1ef28a]/25">
            RESEARCH CHANNELS
          </div>
          {topics.map((t) => (
            <button
              key={t.id}
              onClick={() => setSelectedId(t.id)}
              className={`w-full text-left px-2.5 py-2 text-[10.5px] border transition cursor-pointer ${
                t.id === selectedId
                  ? 'border-[#38bdf8] bg-[#38bdf8]/20 text-[#e0f2fe]'
                  : 'border-transparent hover:border-[#38bdf8]/45 text-[#7cf5d5]'
              }`}
            >
              <div className="font-bold tracking-wider flex items-center justify-between">
                <span>{t.label}</span>
                <span className="text-[9px] text-[#38bdf8]">{t.confidence}%</span>
              </div>
              <div className="text-[8.5px] text-[#3d9981] mt-0.5">
                {t.insightCount} INSIGHTS • {t.handoffs} HANDOFFS
              </div>
            </button>
          ))}
        </div>

        {/* Main Detail Pane */}
        <div className="overflow-y-auto space-y-2.5 pr-1">
          {/* Mandatory Decision Rule Banner */}
          <div className="p-2 border border-[#1ef28a]/65 bg-[#072922] flex items-center gap-2 text-[10.5px]">
            <ShieldAlert className="w-4 h-4 text-[#1ef28a] shrink-0" />
            <div>
              <span className="text-[#1ef28a] font-bold uppercase tracking-wider mr-1.5">
                DECISION RULE:
              </span>
              <span className="text-[#c5fff0]">{topic.decisionRule}</span>
            </div>
          </div>

          {/* Core Metrics */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            <div className="terminal-card p-2">
              <div className="text-[8.5px] text-[#3d9981]">CONFIDENCE</div>
              <div className="text-[16px] font-bold text-[#38bdf8]">{topic.confidence}%</div>
            </div>
            <div className="terminal-card p-2">
              <div className="text-[8.5px] text-[#3d9981]">INSIGHTS</div>
              <div className="text-[16px] font-bold text-[#c5fff0]">{topic.insightCount}</div>
            </div>
            <div className="terminal-card p-2">
              <div className="text-[8.5px] text-[#3d9981]">HANDOFFS</div>
              <div className="text-[16px] font-bold text-[#1ef28a]">{topic.handoffs}</div>
            </div>
            <div className="terminal-card p-2">
              <div className="text-[8.5px] text-[#3d9981]">SOURCES</div>
              <div className="text-[16px] font-bold text-[#7cf5d5]">{topic.sources.length}</div>
            </div>
          </div>

          {/* Fields */}
          <div className="terminal-card p-3 space-y-2.5 text-[10.5px]">
            <div>
              <div className="text-[9px] text-[#3d9981] uppercase tracking-widest">OBJECTIVE</div>
              <div className="text-[#c5fff0] mt-0.5">{topic.objective}</div>
            </div>
            <div className="border-t border-[#1ef28a]/20 pt-2">
              <div className="text-[9px] text-[#3d9981] uppercase tracking-widest">CURRENT WORK</div>
              <div className="text-[#38bdf8] font-semibold mt-0.5 flex items-center gap-1.5">
                <Compass className="w-3.5 h-3.5" />
                {topic.currentWork}
              </div>
            </div>
            <div className="border-t border-[#1ef28a]/20 pt-2">
              <div className="text-[9px] text-[#3d9981] uppercase tracking-widest mb-1">SOURCES</div>
              <div className="flex flex-wrap gap-1.5">
                {topic.sources.map((src) => (
                  <span key={src} className="px-2 py-0.5 text-[9.5px] border border-[#38bdf8]/45 bg-[#072030] text-[#7dd3fc]">
                    {src}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Control Buttons */}
          <div className="flex flex-wrap gap-2">
            <button onClick={() => onAction('SET TARGET', topic.label)} className="terminal-btn px-3 py-1.5 text-[10px]">
              SET TARGET
            </button>
            <button onClick={() => onAction('ASK AGENTS', topic.label)} className="terminal-btn px-3 py-1.5 text-[10px]">
              ASK AGENTS
            </button>
            <button onClick={() => onAction('PRIORITISE', topic.label)} className="terminal-btn-active px-3 py-1.5 text-[10px]">
              PRIORITISE
            </button>
          </div>

          {/* Directive + Handoff controls */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            <form onSubmit={handleDirectiveSubmit} className="terminal-card p-2.5 space-y-1.5">
              <div className="text-[9.5px] font-bold text-[#c5fff0] uppercase tracking-wider">
                SEND DIRECTIVE TO LAB
              </div>
              <div className="flex gap-1.5">
                <input
                  value={directive}
                  onChange={(e) => setDirective(e.target.value)}
                  placeholder="e.g. Focus on Father's Day gift bundles..."
                  className="terminal-input flex-1 px-2 py-1 text-[10px]"
                />
                <button type="submit" className="terminal-btn px-2.5 py-1 text-[10px] flex items-center gap-1">
                  <Send className="w-3 h-3" />
                  SEND
                </button>
              </div>
            </form>

            <div className="terminal-card p-2.5 space-y-1.5">
              <div className="text-[9.5px] font-bold text-[#c5fff0] uppercase tracking-wider">
                HANDOFF FINDING TO FACTORY
              </div>
              <div className="flex gap-1.5">
                <select
                  value={handoffTarget}
                  onChange={(e) => setHandoffTarget(e.target.value)}
                  className="terminal-input flex-1 px-2 py-1 text-[10px]"
                >
                  {HANDOFF_TARGETS.map((ht) => (
                    <option key={ht} value={ht} className="bg-[#041311]">
                      {ht}
                    </option>
                  ))}
                </select>
                <button
                  onClick={() => onHandoff(topic.label, handoffTarget)}
                  className="terminal-btn-active px-2.5 py-1 text-[10px] flex items-center gap-1 shrink-0"
                >
                  <ArrowRight className="w-3 h-3" />
                  HANDOFF
                </button>
              </div>
            </div>
          </div>

          {/* Findings */}
          <div className="terminal-card p-2.5 space-y-1.5">
            <div className="text-[10px] font-bold tracking-widest text-[#c5fff0] uppercase border-b border-[#1ef28a]/25 pb-1">
              VERIFIED FINDINGS
            </div>
            {topic.findings.map((f) => (
              <div key={f.id} className="p-2 border border-[#38bdf8]/30 bg-[#051824] flex items-center justify-between gap-2 text-[10px]">
                <div>
                  <div className="text-[#c5fff0] font-semibold">{f.title}</div>
                  <div className="text-[9px] text-[#3d9981] mt-0.5">TARGET: {f.recommendedTarget}</div>
                </div>
                <div className="text-right shrink-0">
                  <div className="text-[#38bdf8] font-bold">{f.confidence}%</div>
                  <div className="text-[8.5px] text-[#1ef28a]">{f.impact}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
