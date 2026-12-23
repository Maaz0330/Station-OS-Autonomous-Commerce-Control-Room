import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRightCircle,
  Pause,
  Play,
  RefreshCw,
  Save,
  ShieldCheck,
  Zap,
} from 'lucide-react';
import type { Agent, Factory2Module, Factory2TabId, PipelineStep } from '../../types/station';

interface Factory2ViewProps {
  modules: Factory2Module[];
  agents: Agent[];
  revenue: number;
  ordersToday: number;
  confidence: number;
  liveWorkflows: number;
  onGoMap: () => void;
  onAction: (modId: Factory2TabId, action: string) => void;
  onAdvance: (modId: Factory2TabId) => void;
  onSaveThumbnailIntake: (payload: {
    topic: string;
    photoNotes: string;
    titleText: string;
    style: string;
  }) => void;
  onSaveGameAssetsSpec: (payload: {
    packName: string;
    gridSize: string;
    theme: string;
    palette: string;
    spriteCount: number;
  }) => void;
  onSaveModuleMeta: (modId: 'affiliate' | 'software' | 'music', meta: Record<string, string | boolean>) => void;
}

const F2_TABS: Array<{ id: Factory2TabId; label: string }> = [
  { id: 'thumbnails', label: 'THUMBNAILS' },
  { id: 'game_assets', label: 'GAME ASSETS' },
  { id: 'affiliate', label: 'AFFILIATE' },
  { id: 'software', label: 'SOFTWARE' },
  { id: 'music', label: 'MUSIC' },
];

export const Factory2View: React.FC<Factory2ViewProps> = ({
  modules,
  agents,
  revenue,
  ordersToday,
  confidence,
  liveWorkflows,
  onGoMap,
  onAction,
  onAdvance,
  onSaveThumbnailIntake,
  onSaveGameAssetsSpec,
  onSaveModuleMeta,
}) => {
  const [tab, setTab] = useState<Factory2TabId>('thumbnails');

  const thumbMod = modules.find((m) => m.id === 'thumbnails');
  const assetMod = modules.find((m) => m.id === 'game_assets');
  const activeMod = modules.find((m) => m.id === tab);

  const [thumbTopic, setThumbTopic] = useState(
    thumbMod?.intake?.topic || 'Inside an AI Space Station Business'
  );
  const [thumbNotes, setThumbNotes] = useState(
    thumbMod?.intake?.photoNotes || 'High contrast portrait left, neon terminal background'
  );
  const [thumbTitle, setThumbTitle] = useState(thumbMod?.intake?.titleText || '22 AI AGENTS');
  const [thumbStyle, setThumbStyle] = useState(
    thumbMod?.intake?.style || 'Retro Sci-Fi Terminal'
  );

  const [packName, setPackName] = useState(
    assetMod?.spec?.packName || 'Retro Station Icon Pack v1.2'
  );
  const [gridSize, setGridSize] = useState(assetMod?.spec?.gridSize || '48x48');
  const [assetTheme, setAssetTheme] = useState(
    assetMod?.spec?.theme || 'Sci-Fi Terminal HUD & Props'
  );
  const [assetPalette, setAssetPalette] = useState(
    assetMod?.spec?.palette || '16-color emerald / amber / magenta'
  );
  const [spriteCount, setSpriteCount] = useState(String(assetMod?.spec?.spriteCount || 32));

  const crew = agents.filter((a) => a.roomId === 'factory2');
  const activePipeline: PipelineStep[] = activeMod?.pipeline || [];
  const nextStep = activePipeline.find((p) => p.status !== 'done') || activePipeline[0];

  const variants = thumbMod?.variants || [
    { id: 'V1', label: 'Cyan Rim Focus', score: 92, c1: '#07222b', c2: '#38bdf8', c3: '#1ef28a' },
    { id: 'V2', label: 'Amber Alert Split', score: 89, c1: '#241206', c2: '#ff7a1a', c3: '#f5b041' },
    { id: 'V3', label: 'Magenta Core Glow', score: 86, c1: '#1d0a26', c2: '#e879f9', c3: '#7cf5d5' },
    { id: 'V4', label: 'Clean Emerald Deck', score: 84, c1: '#062019', c2: '#1ef28a', c3: '#c5fff0' },
  ];

  const sprites = assetMod?.sprites || [
    { name: 'BOT-01', c: '#1ef28a', shape: 'bot' },
    { name: 'CRATE', c: '#f5b041', shape: 'crate' },
    { name: 'KEYCARD', c: '#38bdf8', shape: 'card' },
    { name: 'CORE', c: '#e879f9', shape: 'core' },
    { name: 'CONSOLE', c: '#7cf5d5', shape: 'console' },
    { name: 'MEDKIT', c: '#ff7a1a', shape: 'med' },
    { name: 'DRONE', c: '#f0abfc', shape: 'bot' },
    { name: 'FUEL', c: '#fbbf24', shape: 'core' },
  ];

  return (
    <div className="w-full h-full flex flex-col overflow-hidden terminal-panel bg-[#041311]">
      {/* Header */}
      <div className="px-3 py-2 border-b border-[#e879f9]/50 bg-[#1a0920] flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <button onClick={onGoMap} className="terminal-btn px-2.5 py-1 text-[10px] flex items-center gap-1">
            <ArrowLeft className="w-3 h-3" />
            MAP
          </button>
          <div>
            <div className="text-[12px] font-bold tracking-widest text-[#e879f9] uppercase">
              FACTORY 2 // AUTONOMOUS OUTPUT TERMINAL
            </div>
            <div className="text-[9px] text-[#7cf5d5]/80 uppercase tracking-wider">
              THUMBNAIL STUDIO • GAME ASSETS (PIXELLAB) • AFFILIATE • SOFTWARE • MUSIC
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {activeMod?.status === 'hold' && (
            <span className="px-2 py-0.5 text-[9.5px] border border-[#ff7a1a] text-[#ff7a1a] bg-[#2a1407] font-bold">
              MODULE ON HOLD
            </span>
          )}
          <span className="px-2 py-0.5 text-[9.5px] border border-[#e879f9]/70 text-[#f0abfc] bg-[#2a0f33]">
            RM-04 // MAGENTA BAY
          </span>
        </div>
      </div>

      {/* Body */}
      <div className="flex-1 overflow-y-auto p-3 space-y-3">
        {/* Metric Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
          <MetricCard label="FIVERR / DIGITAL REV" value={`$${revenue.toLocaleString()}`} color="#e879f9" />
          <MetricCard label="ORDERS TODAY" value={String(ordersToday)} color="#f0abfc" />
          <MetricCard label="CONFIDENCE %" value={`${activeMod?.confidence ?? confidence}%`} color="#1ef28a" />
          <MetricCard label="LIVE WORKFLOWS" value={`${liveWorkflows} OPS`} color="#7cf5d5" />
        </div>

        {/* Sub-tabs + Shared Action Buttons */}
        <div className="flex flex-wrap items-center justify-between gap-2 terminal-card p-2">
          <div className="flex flex-wrap gap-1.5">
            {F2_TABS.map((t) => {
              const m = modules.find((x) => x.id === t.id);
              return (
                <button
                  key={t.id}
                  onClick={() => setTab(t.id)}
                  className={`px-2.5 py-1 text-[10px] font-bold tracking-wider border uppercase cursor-pointer transition ${
                    tab === t.id
                      ? 'border-[#e879f9] bg-[#e879f9]/20 text-[#fae8ff]'
                      : 'border-[#1ef28a]/25 bg-[#041311] text-[#7cf5d5] hover:border-[#e879f9]/60'
                  }`}
                >
                  {t.label}
                  {m?.status === 'hold' && <span className="text-[8px] text-[#ff7a1a] ml-1">[HOLD]</span>}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap gap-1.5">
            <button onClick={() => onAction(tab, 'HOLD')} className="terminal-btn px-2 py-1 text-[9.5px] flex items-center gap-1">
              <Pause className="w-3 h-3" /> {activeMod?.status === 'hold' ? 'RESUME' : 'HOLD'}
            </button>
            <button onClick={() => onAction(tab, 'BOOST')} className="terminal-btn px-2 py-1 text-[9.5px] flex items-center gap-1">
              <Zap className="w-3 h-3 text-[#e879f9]" /> BOOST
            </button>
            <button onClick={() => onAction(tab, 'REROLL')} className="terminal-btn px-2 py-1 text-[9.5px] flex items-center gap-1">
              <RefreshCw className="w-3 h-3" /> REROLL
            </button>
            <button onClick={() => onAction(tab, 'AUDIT')} className="terminal-btn px-2 py-1 text-[9.5px] flex items-center gap-1">
              <ShieldCheck className="w-3 h-3" /> AUDIT
            </button>
            <button onClick={() => onAction(tab, 'HANDOFF')} className="terminal-btn-active px-2 py-1 text-[9.5px] flex items-center gap-1">
              <ArrowRightCircle className="w-3 h-3" /> HANDOFF
            </button>
          </div>
        </div>

        {/* Thumbnail Studio */}
        {tab === 'thumbnails' && (
          <div className="grid grid-cols-1 xl:grid-cols-[1fr_1.15fr] gap-3">
            <div className="space-y-3">
              <section className="terminal-card p-2.5 space-y-2">
                <div className="text-[10.5px] font-bold tracking-widest text-[#f0abfc] border-b border-[#e879f9]/30 pb-1">
                  THUMBNAIL STUDIO // ORDER INTAKE (SQLITE)
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[10px]">
                  <label className="block">
                    <span className="text-[8.5px] text-[#3d9981] uppercase">TOPIC</span>
                    <input value={thumbTopic} onChange={(e) => setThumbTopic(e.target.value)} className="terminal-input w-full px-2 py-1 mt-0.5 text-[10px]" />
                  </label>
                  <label className="block">
                    <span className="text-[8.5px] text-[#3d9981] uppercase">TITLE TEXT</span>
                    <input value={thumbTitle} onChange={(e) => setThumbTitle(e.target.value)} className="terminal-input w-full px-2 py-1 mt-0.5 text-[10px]" />
                  </label>
                  <label className="block">
                    <span className="text-[8.5px] text-[#3d9981] uppercase">PHOTO NOTES</span>
                    <input value={thumbNotes} onChange={(e) => setThumbNotes(e.target.value)} className="terminal-input w-full px-2 py-1 mt-0.5 text-[10px]" />
                  </label>
                  <label className="block">
                    <span className="text-[8.5px] text-[#3d9981] uppercase">STYLE</span>
                    <input value={thumbStyle} onChange={(e) => setThumbStyle(e.target.value)} className="terminal-input w-full px-2 py-1 mt-0.5 text-[10px]" />
                  </label>
                </div>
                {thumbMod?.generatedPrompt && (
                  <div className="p-2 bg-[#03100e] border border-[#e879f9]/30 text-[9px] text-[#7cf5d5]/90">
                    <span className="text-[#e879f9] font-bold">PROMPT: </span>
                    {thumbMod.generatedPrompt}
                  </div>
                )}
                <button
                  onClick={() =>
                    onSaveThumbnailIntake({
                      topic: thumbTopic,
                      photoNotes: thumbNotes,
                      titleText: thumbTitle,
                      style: thumbStyle,
                    })
                  }
                  className="terminal-btn-active w-full py-1.5 text-[10px] flex items-center justify-center gap-1.5"
                >
                  <Save className="w-3.5 h-3.5" />
                  SAVE INTAKE &amp; BUILD PROMPT
                </button>
              </section>

              <PersistedPipeline
                title="STUDIO PIPELINE"
                accent="#e879f9"
                steps={activePipeline}
                nextLabel={nextStep ? `RUN ${nextStep.step} ${nextStep.name}` : 'CYCLE'}
                onAdvance={() => onAdvance('thumbnails')}
                disabled={activeMod?.status === 'hold'}
              />
            </div>

            <section className="terminal-card p-2.5">
              <div className="flex items-center justify-between border-b border-[#e879f9]/30 pb-1.5 mb-2">
                <span className="text-[10.5px] font-bold tracking-widest text-[#f0abfc]">
                  FOUR-IMAGE RENDER GRID
                </span>
                <span className="text-[9px] text-[#3d9981]">1280x720 PREVIEW (MOCK)</span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {variants.map((v) => (
                  <div key={v.id} className="border border-[#e879f9]/40 bg-[#03100e] p-1.5">
                    <svg viewBox="0 0 160 90" className="w-full h-[108px] block border border-[#1ef28a]/20">
                      <rect width="160" height="90" fill={v.c1} />
                      <circle cx="122" cy="46" r="34" fill={v.c2} fillOpacity="0.22" />
                      <rect x="100" y="20" width="44" height="50" rx="4" fill="#041311" stroke={v.c2} strokeWidth="1.5" />
                      <circle cx="122" cy="39" r="10" fill={v.c2} fillOpacity="0.55" />
                      <rect x="10" y="22" width="76" height="44" fill={v.c1} fillOpacity="0.82" />
                      <text x="12" y="42" fill={v.c3} fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                        {thumbTitle.slice(0, 12).toUpperCase()}
                      </text>
                      <text x="12" y="56" fill="#c5fff0" fontSize="6.5" fontFamily="IBM Plex Mono, monospace">
                        {v.label.toUpperCase()}
                      </text>
                      <rect x="6" y="6" width="22" height="11" fill={v.c2} />
                      <text x="17" y="14" textAnchor="middle" fill="#041311" fontSize="7" fontWeight="700">
                        {v.id}
                      </text>
                    </svg>
                    <div className="flex items-center justify-between text-[9.5px] mt-1">
                      <span className="text-[#c5fff0]">{v.label}</span>
                      <span className="text-[#1ef28a] font-bold">CTR {v.score}%</span>
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-2 p-2 border border-[#1ef28a]/25 bg-[#03100e] text-[9px] text-[#7cf5d5]">
                FIVERR RULE: Step 05 packages mock files into the owner approval gate. Upload deliveries manually and log payout in <b>FEEDBACK</b>.
              </div>
            </section>
          </div>
        )}

        {/* Game Assets Studio */}
        {tab === 'game_assets' && (
          <div className="grid grid-cols-1 xl:grid-cols-[1fr_1.15fr] gap-3">
            <div className="space-y-3">
              <section className="terminal-card p-2.5 space-y-2">
                <div className="text-[10.5px] font-bold tracking-widest text-[#f0abfc] border-b border-[#e879f9]/30 pb-1">
                  GAME ASSETS // SPEC SHEET (SQLITE)
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[10px]">
                  <label className="block sm:col-span-2">
                    <span className="text-[8.5px] text-[#3d9981] uppercase">PACK NAME</span>
                    <input value={packName} onChange={(e) => setPackName(e.target.value)} className="terminal-input w-full px-2 py-1 mt-0.5 text-[10px]" />
                  </label>
                  <label className="block">
                    <span className="text-[8.5px] text-[#3d9981] uppercase">GRID SIZE</span>
                    <input value={gridSize} onChange={(e) => setGridSize(e.target.value)} className="terminal-input w-full px-2 py-1 mt-0.5 text-[10px]" />
                  </label>
                  <label className="block">
                    <span className="text-[8.5px] text-[#3d9981] uppercase">SPRITE COUNT</span>
                    <input type="number" value={spriteCount} onChange={(e) => setSpriteCount(e.target.value)} className="terminal-input w-full px-2 py-1 mt-0.5 text-[10px]" />
                  </label>
                  <label className="block">
                    <span className="text-[8.5px] text-[#3d9981] uppercase">THEME</span>
                    <input value={assetTheme} onChange={(e) => setAssetTheme(e.target.value)} className="terminal-input w-full px-2 py-1 mt-0.5 text-[10px]" />
                  </label>
                  <label className="block">
                    <span className="text-[8.5px] text-[#3d9981] uppercase">PALETTE</span>
                    <input value={assetPalette} onChange={(e) => setAssetPalette(e.target.value)} className="terminal-input w-full px-2 py-1 mt-0.5 text-[10px]" />
                  </label>
                </div>
                <button
                  onClick={() =>
                    onSaveGameAssetsSpec({
                      packName,
                      gridSize,
                      theme: assetTheme,
                      palette: assetPalette,
                      spriteCount: parseInt(spriteCount, 10) || 32,
                    })
                  }
                  className="terminal-btn-active w-full py-1.5 text-[10px] flex items-center justify-center gap-1.5"
                >
                  <Save className="w-3.5 h-3.5" />
                  SAVE SPEC SHEET
                </button>
              </section>

              <PersistedPipeline
                title="GAME ASSETS PIPELINE (PIXELLAB ADAPTER)"
                accent="#e879f9"
                steps={activePipeline}
                nextLabel={nextStep ? `RUN ${nextStep.step} ${nextStep.name}` : 'CYCLE'}
                onAdvance={() => onAdvance('game_assets')}
                disabled={activeMod?.status === 'hold'}
              />
            </div>

            <section className="terminal-card p-2.5">
              <div className="flex items-center justify-between border-b border-[#e879f9]/30 pb-1.5 mb-2">
                <span className="text-[10.5px] font-bold tracking-widest text-[#f0abfc]">
                  SPRITE PACK PREVIEW GRID
                </span>
                <span className="text-[9px] text-[#3d9981]">{gridSize} PIXEL ART (MOCK)</span>
              </div>
              <div className="grid grid-cols-4 gap-2">
                {sprites.map((s, idx) => (
                  <div key={`${s.name}-${idx}`} className="border border-[#e879f9]/30 bg-[#03100e] p-2 text-center">
                    <svg viewBox="0 0 24 24" className="w-12 h-12 mx-auto" style={{ imageRendering: 'pixelated' }}>
                      <rect x="2" y="2" width="20" height="20" fill="#061d19" />
                      {s.shape === 'bot' && (
                        <>
                          <rect x="7" y="5" width="10" height="7" fill="#c5fff0" />
                          <rect x="9" y="7" width="6" height="3" fill={s.c} />
                          <rect x="6" y="12" width="12" height="7" fill={s.c} />
                          <rect x="7" y="19" width="4" height="2" fill="#3d9981" />
                          <rect x="13" y="19" width="4" height="2" fill="#3d9981" />
                        </>
                      )}
                      {s.shape === 'crate' && (
                        <>
                          <rect x="4" y="4" width="16" height="16" fill={s.c} />
                          <rect x="6" y="6" width="12" height="12" fill="#041311" />
                          <rect x="8" y="8" width="8" height="8" fill={s.c} />
                        </>
                      )}
                      {s.shape === 'card' && (
                        <>
                          <rect x="4" y="7" width="16" height="10" fill={s.c} />
                          <rect x="6" y="9" width="4" height="3" fill="#041311" />
                          <rect x="12" y="10" width="6" height="2" fill="#041311" />
                        </>
                      )}
                      {s.shape === 'core' && (
                        <>
                          <rect x="8" y="4" width="8" height="16" fill={s.c} />
                          <rect x="4" y="8" width="16" height="8" fill={s.c} />
                          <rect x="9" y="9" width="6" height="6" fill="#c5fff0" />
                        </>
                      )}
                      {s.shape === 'console' && (
                        <>
                          <rect x="4" y="5" width="16" height="10" fill={s.c} />
                          <rect x="6" y="7" width="12" height="6" fill="#041311" />
                          <rect x="6" y="16" width="12" height="4" fill="#3d9981" />
                        </>
                      )}
                      {s.shape === 'med' && (
                        <>
                          <rect x="5" y="6" width="14" height="12" fill="#c5fff0" />
                          <rect x="10" y="8" width="4" height="8" fill={s.c} />
                          <rect x="8" y="10" width="8" height="4" fill={s.c} />
                        </>
                      )}
                    </svg>
                    <div className="text-[8.5px] text-[#7cf5d5] mt-1">{s.name}</div>
                  </div>
                ))}
              </div>
              <div className="mt-2 p-2 border border-[#1ef28a]/25 bg-[#03100e] text-[9px] text-[#7cf5d5]">
                PACK TARGET: <b>{packName}</b> • {spriteCount} sprites • {assetPalette}. Calls <code>mock:pixellab-v2</code> (zero paid API spend).
              </div>
            </section>
          </div>
        )}

        {/* Affiliate / Software / Music tabs (Phase 5 persisted pipelines + editable briefs) */}
        {(tab === 'affiliate' || tab === 'software' || tab === 'music') && (
          <Phase5ModulePanel
            tab={tab}
            mod={activeMod}
            onAdvance={() => onAdvance(tab)}
            onSaveMeta={(meta) => onSaveModuleMeta(tab, meta)}
          />
        )}

        {/* Crew footer */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
          {crew.map((m) => (
            <div key={m.id} className="terminal-card p-2 flex items-center justify-between text-[10px]">
              <div>
                <div className="font-bold text-[#c5fff0]">{m.name}</div>
                <div className="text-[8.5px] text-[#e879f9]">{m.role}</div>
              </div>
              <div className="text-right">
                <div className="text-[9px] text-[#7cf5d5]">LOAD {m.load}%</div>
                <div className="w-20 h-1.5 bg-[#03100e] border border-[#1ef28a]/25 mt-0.5">
                  <div className="h-full bg-[#e879f9]" style={{ width: `${m.load}%` }} />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

const MetricCard: React.FC<{ label: string; value: string; color: string }> = ({ label, value, color }) => (
  <div className="terminal-card p-2.5">
    <div className="text-[9px] text-[#3d9981] uppercase tracking-widest">{label}</div>
    <div className="text-[17px] font-bold mt-0.5" style={{ color }}>
      {value}
    </div>
  </div>
);

const PersistedPipeline: React.FC<{
  title: string;
  accent: string;
  steps: PipelineStep[];
  nextLabel: string;
  onAdvance: () => void;
  disabled?: boolean;
}> = ({ title, accent, steps, nextLabel, onAdvance, disabled }) => (
  <section className="terminal-card p-2.5 space-y-2">
    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#1ef28a]/25 pb-1.5">
      <span className="text-[10.5px] font-bold tracking-widest text-[#c5fff0]">{title}</span>
      <button
        disabled={disabled}
        onClick={onAdvance}
        className="terminal-btn-active px-2.5 py-1 text-[9.5px] flex items-center gap-1 disabled:opacity-50"
      >
        <Play className="w-3 h-3" />
        {nextLabel}
      </button>
    </div>
    {steps.map((st) => (
      <div
        key={st.step}
        className={`p-2 border ${
          st.status === 'blocked'
            ? 'border-[#ff7a1a] bg-[#2a1407]/70'
            : 'border-[#1ef28a]/25 bg-[#03100e]'
        }`}
      >
        <div className="flex items-center justify-between text-[10px]">
          <span className="font-bold text-[#c5fff0]">
            <span style={{ color: accent }} className="mr-1.5">{st.step}</span>
            {st.name}
          </span>
          <span
            className="text-[8.5px] uppercase font-bold"
            style={{ color: st.status === 'blocked' ? '#ff7a1a' : accent }}
          >
            {st.status} • {st.progress}%
          </span>
        </div>
        <div className="text-[9.5px] text-[#7cf5d5]/85 mt-0.5">{st.currentItem}</div>
        <div className="w-full h-1.5 bg-[#020a09] border border-[#1ef28a]/20 mt-1">
          <div
            className="h-full transition-all duration-300"
            style={{ width: `${st.progress}%`, backgroundColor: st.status === 'blocked' ? '#ff7a1a' : accent }}
          />
        </div>
      </div>
    ))}
  </section>
);

const Phase5ModulePanel: React.FC<{
  tab: 'affiliate' | 'software' | 'music';
  mod?: Factory2Module;
  onAdvance: () => void;
  onSaveMeta: (meta: Record<string, string | boolean>) => void;
}> = ({ tab, mod, onAdvance, onSaveMeta }) => {
  const accent = tab === 'affiliate' ? '#1ef28a' : tab === 'software' ? '#38bdf8' : '#f0abfc';
  const steps = mod?.pipeline || [];
  const nextStep = steps.find((p) => p.status !== 'done') || steps[0];

  const [affCampaign, setAffCampaign] = useState(String(mod?.meta?.campaign || 'Creator POD Toolkit Guide'));
  const [affPartners, setAffPartners] = useState(String(mod?.meta?.partners || 'Printify, Canva, Notion'));
  const [affComm, setAffComm] = useState(String(mod?.meta?.commission || '20% recurring / flat CPA'));

  const [swTool, setSwTool] = useState(String(mod?.meta?.toolName || 'Thumbnail Safe-Zone Checker'));
  const [swAudience, setSwAudience] = useState(String(mod?.meta?.targetAudience || 'YouTube creators & editors'));
  const [swPrice, setSwPrice] = useState(String(mod?.meta?.monetization || 'Free lead magnet + $9 Pro pack'));

  const [muTitle, setMuTitle] = useState(String(mod?.meta?.packTitle || 'Lo-Fi Station Vol. 2'));
  const [muBpm, setMuBpm] = useState(String(mod?.meta?.bpm || '90 BPM'));
  const [muMood, setMuMood] = useState(String(mod?.meta?.mood || 'Deep Focus Synth Chill'));
  const [muCount, setMuCount] = useState(String(mod?.meta?.trackCount || '8 seamless loops'));

  const handleSave = () => {
    if (tab === 'affiliate') {
      onSaveMeta({ campaign: affCampaign, partners: affPartners, commission: affComm, disclosureAttached: true });
    } else if (tab === 'software') {
      onSaveMeta({ toolName: swTool, targetAudience: swAudience, monetization: swPrice, stack: 'Single-file React / Zero paid APIs' });
    } else {
      onSaveMeta({ packTitle: muTitle, bpm: muBpm, mood: muMood, trackCount: muCount });
    }
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-[0.9fr_1.15fr] gap-3">
      <section className="terminal-card p-2.5 space-y-2">
        <div className="text-[10.5px] font-bold tracking-widest border-b border-[#1ef28a]/25 pb-1" style={{ color: accent }}>
          {tab.toUpperCase()} BRIEF &amp; COMPLIANCE (SQLITE)
        </div>

        {tab === 'affiliate' && (
          <div className="space-y-2 text-[10px]">
            <label className="block">
              <span className="text-[8.5px] text-[#3d9981] uppercase">CAMPAIGN TITLE</span>
              <input value={affCampaign} onChange={(e) => setAffCampaign(e.target.value)} className="terminal-input w-full px-2 py-1 mt-0.5 text-[10px]" />
            </label>
            <label className="block">
              <span className="text-[8.5px] text-[#3d9981] uppercase">PARTNERS</span>
              <input value={affPartners} onChange={(e) => setAffPartners(e.target.value)} className="terminal-input w-full px-2 py-1 mt-0.5 text-[10px]" />
            </label>
            <label className="block">
              <span className="text-[8.5px] text-[#3d9981] uppercase">COMMISSION STRUCTURE</span>
              <input value={affComm} onChange={(e) => setAffComm(e.target.value)} className="terminal-input w-full px-2 py-1 mt-0.5 text-[10px]" />
            </label>
            <div className="p-2 border border-[#1ef28a]/30 bg-[#03100e] text-[9px] text-[#1ef28a]">
              MANDATORY: Clear affiliate disclosure banner auto-attached before Step 04 owner approval gate.
            </div>
          </div>
        )}

        {tab === 'software' && (
          <div className="space-y-2 text-[10px]">
            <label className="block">
              <span className="text-[8.5px] text-[#3d9981] uppercase">TOOL NAME</span>
              <input value={swTool} onChange={(e) => setSwTool(e.target.value)} className="terminal-input w-full px-2 py-1 mt-0.5 text-[10px]" />
            </label>
            <label className="block">
              <span className="text-[8.5px] text-[#3d9981] uppercase">TARGET AUDIENCE</span>
              <input value={swAudience} onChange={(e) => setSwAudience(e.target.value)} className="terminal-input w-full px-2 py-1 mt-0.5 text-[10px]" />
            </label>
            <label className="block">
              <span className="text-[8.5px] text-[#3d9981] uppercase">MONETIZATION</span>
              <input value={swPrice} onChange={(e) => setSwPrice(e.target.value)} className="terminal-input w-full px-2 py-1 mt-0.5 text-[10px]" />
            </label>
            <div className="p-2 border border-[#38bdf8]/35 bg-[#03100e] text-[9px] text-[#7dd3fc]">
              ZERO PAID API GUARANTEE: Designed as a self-contained local/browser micro-utility.
            </div>
          </div>
        )}

        {tab === 'music' && (
          <div className="space-y-2 text-[10px]">
            <label className="block">
              <span className="text-[8.5px] text-[#3d9981] uppercase">PACK TITLE</span>
              <input value={muTitle} onChange={(e) => setMuTitle(e.target.value)} className="terminal-input w-full px-2 py-1 mt-0.5 text-[10px]" />
            </label>
            <div className="grid grid-cols-2 gap-2">
              <label className="block">
                <span className="text-[8.5px] text-[#3d9981] uppercase">BPM</span>
                <input value={muBpm} onChange={(e) => setMuBpm(e.target.value)} className="terminal-input w-full px-2 py-1 mt-0.5 text-[10px]" />
              </label>
              <label className="block">
                <span className="text-[8.5px] text-[#3d9981] uppercase">TRACK COUNT</span>
                <input value={muCount} onChange={(e) => setMuCount(e.target.value)} className="terminal-input w-full px-2 py-1 mt-0.5 text-[10px]" />
              </label>
            </div>
            <label className="block">
              <span className="text-[8.5px] text-[#3d9981] uppercase">MOOD / STYLE</span>
              <input value={muMood} onChange={(e) => setMuMood(e.target.value)} className="terminal-input w-full px-2 py-1 mt-0.5 text-[10px]" />
            </label>
            <div className="p-2 border border-[#e879f9]/35 bg-[#03100e] text-[9px] text-[#f0abfc]">
              RIGHTS RULE: Original royalty-free loops only. Step 04 locks release for owner sign-off.
            </div>
          </div>
        )}

        <button onClick={handleSave} className="terminal-btn-active w-full py-1.5 text-[10px] flex items-center justify-center gap-1.5">
          <Save className="w-3.5 h-3.5" />
          SAVE {tab.toUpperCase()} BRIEF
        </button>
      </section>

      <PersistedPipeline
        title={`${tab.toUpperCase()} PIPELINE (SQLITE)`}
        accent={accent}
        steps={steps}
        nextLabel={nextStep ? `RUN ${nextStep.step} ${nextStep.name}` : 'CYCLE'}
        onAdvance={onAdvance}
        disabled={mod?.status === 'hold'}
      />
    </div>
  );
};
