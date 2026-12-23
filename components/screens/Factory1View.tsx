import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRightCircle,
  CheckCircle2,
  Pause,
  Play,
  RefreshCw,
  ShieldCheck,
  Zap,
} from 'lucide-react';
import type { Agent, Factory1Shop, Factory1ShopId, Product } from '../../types/station';

interface Factory1ViewProps {
  shops: Factory1Shop[];
  products: Product[];
  agents: Agent[];
  revenue: number;
  confidence: number;
  liveWorkflows: number;
  onGoMap: () => void;
  onSelectAgent: (id: string) => void;
  onAction: (shopId: Factory1ShopId, action: string) => void;
  onAdvance: (shopId: Factory1ShopId) => void;
}

export const Factory1View: React.FC<Factory1ViewProps> = ({
  shops,
  products,
  agents,
  revenue,
  confidence,
  liveWorkflows,
  onGoMap,
  onSelectAgent,
  onAction,
  onAdvance,
}) => {
  const [activeShopId, setActiveShopId] = useState<Factory1ShopId>('floral');
  const [busy, setBusy] = useState(false);

  const shop = shops.find((s) => s.id === activeShopId) || shops[0];
  const shopProducts = products.filter((p) => p.shop === activeShopId);
  const crew = agents.filter((a) => a.roomId === 'factory1');

  const nextStage = shop.pipeline.find((p) => p.status !== 'done') || shop.pipeline[1];

  const runAction = async (fn: () => void) => {
    setBusy(true);
    try {
      fn();
    } finally {
      window.setTimeout(() => setBusy(false), 350);
    }
  };

  return (
    <div className="w-full h-full flex flex-col overflow-hidden terminal-panel bg-[#041311]">
      {/* Header */}
      <div className="px-3 py-2 border-b border-[#f5b041]/50 bg-[#1a1407] flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <button onClick={onGoMap} className="terminal-btn px-2.5 py-1 text-[10px] flex items-center gap-1">
            <ArrowLeft className="w-3 h-3" />
            MAP
          </button>
          <div>
            <div className="text-[12px] font-bold tracking-widest text-[#f5b041] uppercase">
              FACTORY 1 // ETSY PRODUCTION TERMINAL
            </div>
            <div className="text-[9px] text-[#7cf5d5]/80 uppercase tracking-wider">
              OFFICIAL API ONLY • PRINTIFY POD • AI + PRINT PARTNER DISCLOSED
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {shop.status === 'hold' && (
            <span className="px-2 py-0.5 text-[9.5px] border border-[#ff7a1a] text-[#ff7a1a] bg-[#2a1407] font-bold">
              SHOP ON HOLD
            </span>
          )}
          <span className="px-2 py-0.5 text-[9.5px] border border-[#f5b041]/70 text-[#f5b041] bg-[#2a1d08]">
            RM-03 // AMBER BAY
          </span>
        </div>
      </div>

      {/* Scrollable Body */}
      <div className="flex-1 overflow-y-auto p-3 space-y-3">
        {/* Top Metric Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
          <StatCard label="ETSY REVENUE" value={`$${revenue.toLocaleString()}`} color="#f5b041" />
          <StatCard label="CONFIDENCE %" value={`${shop.confidence || confidence}%`} color="#1ef28a" />
          <StatCard label="ROOM CREW" value={`${crew.length} ACTIVE`} color="#7cf5d5" />
          <StatCard label="LIVE WORKFLOWS" value={`${liveWorkflows} OPS`} color="#c5fff0" />
        </div>

        {/* Shop Tabs + Action Buttons */}
        <div className="flex flex-wrap items-center justify-between gap-2 terminal-card p-2">
          <div className="flex flex-wrap items-center gap-1.5">
            {shops.map((s) => (
              <button
                key={s.id}
                onClick={() => setActiveShopId(s.id)}
                className={`px-2.5 py-1.5 text-[10px] border uppercase tracking-wider transition cursor-pointer ${
                  s.id === activeShopId
                    ? 'border-[#f5b041] bg-[#f5b041]/20 text-[#fef3c7]'
                    : 'border-[#1ef28a]/25 bg-[#041311] text-[#7cf5d5] hover:border-[#f5b041]/60'
                }`}
              >
                <div className="font-bold flex items-center gap-1">
                  {s.shortName}
                  {s.status === 'hold' && <span className="text-[8px] text-[#ff7a1a]">[HOLD]</span>}
                </div>
                <div className="text-[8.5px] opacity-80">
                  ${s.revenue.toLocaleString()} • {s.orders} ORD
                </div>
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <button onClick={() => runAction(() => onAction(shop.id, 'HOLD'))} className="terminal-btn px-2 py-1 text-[9.5px] flex items-center gap-1">
              <Pause className="w-3 h-3" /> {shop.status === 'hold' ? 'RESUME' : 'HOLD'}
            </button>
            <button onClick={() => runAction(() => onAction(shop.id, 'BOOST'))} className="terminal-btn px-2 py-1 text-[9.5px] flex items-center gap-1">
              <Zap className="w-3 h-3 text-[#f5b041]" /> BOOST
            </button>
            <button onClick={() => runAction(() => onAction(shop.id, 'REROLL'))} className="terminal-btn px-2 py-1 text-[9.5px] flex items-center gap-1">
              <RefreshCw className="w-3 h-3" /> REROLL
            </button>
            <button onClick={() => runAction(() => onAction(shop.id, 'AUDIT'))} className="terminal-btn px-2 py-1 text-[9.5px] flex items-center gap-1">
              <ShieldCheck className="w-3 h-3" /> AUDIT
            </button>
            <button onClick={() => runAction(() => onAction(shop.id, 'HANDOFF'))} className="terminal-btn-active px-2 py-1 text-[9.5px] flex items-center gap-1">
              <ArrowRightCircle className="w-3 h-3" /> HANDOFF
            </button>
          </div>
        </div>

        {/* Main Grid: Pipeline + Generation Window */}
        <div className="grid grid-cols-1 xl:grid-cols-[1.25fr_0.95fr] gap-3">
          {/* 6-Step Pipeline */}
          <section className="terminal-card p-2.5 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#1ef28a]/25 pb-1.5">
              <span className="text-[10.5px] font-bold tracking-widest text-[#c5fff0] uppercase">
                PRODUCTION PIPELINE // {shop.name}
              </span>
              <button
                disabled={busy || shop.status === 'hold'}
                onClick={() => runAction(() => onAdvance(shop.id))}
                className="terminal-btn-active px-2.5 py-1 text-[9.5px] flex items-center gap-1 disabled:opacity-50"
              >
                <Play className="w-3 h-3" />
                RUN {nextStage.step} {nextStage.name}
              </button>
            </div>

            <div className="space-y-1.5">
              {shop.pipeline.map((p) => (
                <div
                  key={p.step}
                  className={`p-2 border ${
                    p.status === 'blocked'
                      ? 'border-[#ff7a1a] bg-[#2a1407]/70'
                      : p.status === 'done'
                      ? 'border-[#1ef28a]/50 bg-[#08241d]/75'
                      : p.status === 'active'
                      ? 'border-[#f5b041]/60 bg-[#1c1609]/70'
                      : 'border-[#1ef28a]/20 bg-[#041311]/70'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="text-[10.5px] font-bold tracking-wider text-[#c5fff0]">
                      <span className="text-[#f5b041] mr-1.5">{p.step}</span>
                      {p.name}
                    </div>
                    <span
                      className={`text-[8.5px] px-1.5 py-0.5 uppercase border ${
                        p.status === 'blocked'
                          ? 'border-[#ff7a1a] text-[#ff7a1a]'
                          : p.status === 'done'
                          ? 'border-[#1ef28a] text-[#1ef28a]'
                          : p.status === 'active'
                          ? 'border-[#f5b041] text-[#f5b041]'
                          : 'border-[#3d9981] text-[#3d9981]'
                      }`}
                    >
                      {p.status}
                    </span>
                  </div>
                  <div className="text-[9px] text-[#3d9981] mt-0.5">{p.description}</div>
                  <div className="text-[9.5px] text-[#7cf5d5] mt-1">{p.currentItem}</div>
                  <div className="mt-1.5 flex items-center gap-2">
                    <div className="flex-1 h-1.5 bg-[#03100e] border border-[#1ef28a]/25 overflow-hidden">
                      <div
                        className="h-full transition-all duration-300"
                        style={{
                          width: `${p.progress}%`,
                          backgroundColor:
                            p.status === 'blocked'
                              ? '#ff7a1a'
                              : p.status === 'done'
                              ? '#1ef28a'
                              : '#f5b041',
                        }}
                      />
                    </div>
                    <span className="text-[9px] text-[#c5fff0] w-8 text-right">{p.progress}%</span>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Generation Window + Crew Cards */}
          <div className="space-y-3">
            <section className="terminal-card p-2.5">
              <div className="flex items-center justify-between border-b border-[#1ef28a]/25 pb-1.5 mb-2">
                <span className="text-[10.5px] font-bold tracking-widest text-[#c5fff0] uppercase">
                  GENERATION WINDOW
                </span>
                <span className="text-[9px] text-[#3d9981]">4 PREVIEWS (MOCK)</span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {shop.designs.map((d) => (
                  <div key={d.id} className="border border-[#1ef28a]/35 bg-[#03100e] p-1.5">
                    <DesignPreviewSvg motif={d.motif} palette={d.palette} label={d.label} />
                    <div className="flex items-center justify-between mt-1.5 text-[9.5px]">
                      <span className="text-[#c5fff0] font-semibold truncate">{d.label}</span>
                      <span className="text-[#1ef28a] font-bold shrink-0 ml-1">{d.confidence}%</span>
                    </div>
                    <div className="text-[8.5px] text-[#3d9981] truncate">{d.subtitle}</div>
                  </div>
                ))}
              </div>
            </section>

            {/* Room Crew Cards */}
            <section className="terminal-card p-2.5">
              <div className="flex items-center justify-between border-b border-[#1ef28a]/25 pb-1.5 mb-2">
                <span className="text-[10.5px] font-bold tracking-widest text-[#c5fff0] uppercase">
                  ROOM CREW
                </span>
                <span className="text-[9px] text-[#f5b041]">{crew.length} ASSIGNED</span>
              </div>
              <div className="space-y-1.5">
                {crew.map((member) => (
                  <button
                    key={member.id}
                    onClick={() => onSelectAgent(member.id)}
                    className="w-full text-left p-2 border border-[#f5b041]/35 bg-[#061c18] hover:border-[#f5b041] transition cursor-pointer"
                  >
                    <div className="flex items-center justify-between text-[10.5px]">
                      <span className="font-bold text-[#c5fff0]">{member.name}</span>
                      <span className="text-[9px] text-[#f5b041]">{member.role}</span>
                    </div>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-[8.5px] text-[#3d9981]">LOAD</span>
                      <div className="flex-1 h-1.5 bg-[#03100e] border border-[#1ef28a]/20 overflow-hidden">
                        <div className="h-full bg-[#f5b041]" style={{ width: `${member.load}%` }} />
                      </div>
                      <span className="text-[9px] text-[#c5fff0]">{member.load}%</span>
                    </div>
                  </button>
                ))}
              </div>
            </section>
          </div>
        </div>

        {/* Etsy Draft Listings & Compliance Ledger (SQLite products table) */}
        <section className="terminal-card p-2.5">
          <div className="flex items-center justify-between border-b border-[#1ef28a]/25 pb-1.5 mb-2">
            <span className="text-[10.5px] font-bold tracking-widest text-[#c5fff0] uppercase">
              ETSY DRAFT LISTINGS & PRINTIFY COMPLIANCE ({shopProducts.length})
            </span>
            <span className="text-[9px] text-[#1ef28a]">SOURCE: SQLITE products</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
            {shopProducts.map((prod) => (
              <div key={prod.id} className="p-2 border border-[#1ef28a]/30 bg-[#03100e] text-[10px]">
                <div className="flex items-start justify-between gap-2">
                  <div className="font-bold text-[#c5fff0] leading-tight">{prod.title}</div>
                  <span
                    className={`text-[8.5px] px-1.5 py-0.5 uppercase border shrink-0 ${
                      prod.status === 'qc_pending'
                        ? 'border-[#ff7a1a] text-[#ff7a1a]'
                        : prod.status === 'live' || prod.status === 'approved'
                        ? 'border-[#1ef28a] text-[#1ef28a]'
                        : 'border-[#f5b041] text-[#f5b041]'
                    }`}
                  >
                    {prod.status}
                  </span>
                </div>
                <div className="text-[9px] text-[#7cf5d5] mt-1">
                  ${prod.price.toFixed(2)} • MARGIN <b className="text-[#1ef28a]">{prod.marginPct}%</b> • CONF {prod.confidence}%
                </div>
                <div className="flex flex-wrap items-center gap-2 mt-1.5 text-[8.5px]">
                  <span className="text-[#f5b041] flex items-center gap-0.5">
                    <CheckCircle2 className="w-2.5 h-2.5" /> {prod.printPartner}
                  </span>
                  {prod.aiDisclosed && (
                    <span className="text-[#1ef28a] flex items-center gap-0.5">
                      <CheckCircle2 className="w-2.5 h-2.5" /> AI DISCLOSED
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};

const StatCard: React.FC<{ label: string; value: string; color: string }> = ({ label, value, color }) => (
  <div className="terminal-card p-2.5">
    <div className="text-[9px] text-[#3d9981] uppercase tracking-widest">{label}</div>
    <div className="text-[17px] font-bold mt-0.5" style={{ color }}>
      {value}
    </div>
  </div>
);

const DesignPreviewSvg: React.FC<{
  motif: 'floral' | 'candle' | 'portrait';
  palette: [string, string, string];
  label: string;
}> = ({ motif, palette, label }) => {
  const [primary, secondary, bg] = palette;
  return (
    <svg viewBox="0 0 120 82" className="w-full h-[76px] block border border-[#1ef28a]/20" style={{ background: bg }}>
      <rect x="0" y="0" width="120" height="82" fill={bg} />
      {motif === 'floral' && (
        <g stroke={primary} fill="none" strokeWidth="1.6">
          <path d="M60 72 C60 52, 58 34, 60 18" />
          <ellipse cx="44" cy="48" rx="14" ry="6" transform="rotate(-24 44 48)" fill={`${primary}25`} />
          <ellipse cx="76" cy="44" rx="14" ry="6" transform="rotate(24 76 44)" fill={`${primary}25`} />
          <circle cx="60" cy="18" r="10" fill={`${secondary}35`} stroke={secondary} />
          <circle cx="60" cy="18" r="3" fill={secondary} />
          <path d="M22 68 Q60 62 98 68" stroke={secondary} strokeOpacity="0.4" strokeWidth="1" />
        </g>
      )}
      {motif === 'candle' && (
        <g>
          <rect x="38" y="28" width="44" height="44" rx="3" fill="#0d0b09" stroke={primary} strokeWidth="1.5" />
          <rect x="42" y="38" width="36" height="22" fill={secondary} fillOpacity="0.92" />
          <text x="60" y="51" textAnchor="middle" fontSize="5.2" fill="#041311" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
            {label.slice(0, 14).toUpperCase()}
          </text>
          <line x1="60" y1="22" x2="60" y2="28" stroke="#c5fff0" strokeWidth="1.5" />
          <path d="M60 10 C65 16, 65 21, 60 22 C55 21, 55 16, 60 10 Z" fill="#ff7a1a" />
          <circle cx="60" cy="16" r="10" fill="#ff7a1a" fillOpacity="0.18" />
        </g>
      )}
      {motif === 'portrait' && (
        <g stroke={primary} fill="none" strokeWidth="1.5">
          <rect x="30" y="8" width="60" height="66" stroke={secondary} strokeOpacity="0.7" />
          <circle cx="60" cy="30" r="11" fill={`${primary}15`} />
          <path d="M42 64 C42 48, 78 48, 78 64" />
          <path d="M52 29 L55 29 M65 29 L68 29 M56 35 Q60 38 64 35" stroke={secondary} />
        </g>
      )}
    </svg>
  );
};
