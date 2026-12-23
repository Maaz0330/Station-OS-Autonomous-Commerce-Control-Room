import React, { useEffect, useRef, useState } from 'react';
import { Application, Container, Graphics, Text, TextStyle } from 'pixi.js';
import { AlertTriangle, Crosshair, Minus, Plus } from 'lucide-react';
import type { Agent, Room, RoomId } from '../types/station';

interface StationMapProps {
  rooms: Room[];
  agents: Agent[];
  onSelectRoom: (roomId: RoomId) => void;
  onSelectAgent: (agentId: string) => void;
}

const WORLD_W = 1140;
const WORLD_H = 740;

// Corridor connections between rooms
const CORRIDORS: Array<[RoomId, RoomId]> = [
  ['archives', 'bridge'],
  ['bridge', 'warroom'],
  ['research', 'factory1'],
  ['factory1', 'factory2'],
  ['bridge', 'factory1'],
  ['archives', 'research'],
  ['warroom', 'factory2'],
  ['research', 'treasury'],
  ['factory1', 'publishing'],
  ['factory1', 'comms'],
  ['factory2', 'comms'],
  ['factory2', 'quarters'],
  ['treasury', 'publishing'],
  ['publishing', 'comms'],
  ['comms', 'quarters'],
];

function hexToNum(hex: string): number {
  return parseInt(hex.replace('#', ''), 16);
}

interface AgentSpriteState {
  agent: Agent;
  container: Container;
  body: Graphics;
  bubble: Container;
  bubbleBg: Graphics;
  bubbleText: Text;
  x: number;
  y: number;
  tx: number;
  ty: number;
  waitTimer: number;
  phase: number;
}

export const StationMap: React.FC<StationMapProps> = ({
  rooms,
  agents,
  onSelectRoom,
}) => {
  const hostRef = useRef<HTMLDivElement>(null);
  const appRef = useRef<Application | null>(null);
  const worldRef = useRef<Container | null>(null);
  const cameraRef = useRef({ x: 0, y: 0, scale: 1 });
  const dragRef = useRef({
    active: false,
    moved: false,
    startX: 0,
    startY: 0,
    camX: 0,
    camY: 0,
  });

  const [hoveredRoom, setHoveredRoom] = useState<Room | null>(null);
  const [camHud, setCamHud] = useState({ x: 0, y: 0, scale: 1, vw: 1140, vh: 740 });
  const roomsRef = useRef(rooms);
  const agentsRef = useRef(agents);
  const onSelectRoomRef = useRef(onSelectRoom);

  useEffect(() => {
    roomsRef.current = rooms;
    agentsRef.current = agents;
    onSelectRoomRef.current = onSelectRoom;
  }, [rooms, agents, onSelectRoom]);

  const syncCamHud = () => {
    const host = hostRef.current;
    if (!host) return;
    setCamHud({
      x: cameraRef.current.x,
      y: cameraRef.current.y,
      scale: cameraRef.current.scale,
      vw: host.clientWidth || 1000,
      vh: host.clientHeight || 640,
    });
  };

  const applyCamera = (nextX?: number, nextY?: number, nextScale?: number) => {
    const world = worldRef.current;
    if (!world) return;
    if (nextScale !== undefined) {
      cameraRef.current.scale = Math.max(0.55, Math.min(2.1, nextScale));
    }
    if (nextX !== undefined) cameraRef.current.x = nextX;
    if (nextY !== undefined) cameraRef.current.y = nextY;

    world.position.set(cameraRef.current.x, cameraRef.current.y);
    world.scale.set(cameraRef.current.scale);
    syncCamHud();
  };

  const fitView = () => {
    const host = hostRef.current;
    if (!host) return;
    const vw = host.clientWidth || 1000;
    const vh = host.clientHeight || 640;
    const scale = Math.min((vw - 36) / WORLD_W, (vh - 36) / WORLD_H, 1.35);
    const x = (vw - WORLD_W * scale) / 2;
    const y = (vh - WORLD_H * scale) / 2;
    applyCamera(x, y, Math.max(0.58, scale));
  };

  const zoomBy = (factor: number) => {
    const host = hostRef.current;
    if (!host) return;
    const cx = host.clientWidth / 2;
    const cy = host.clientHeight / 2;
    const oldScale = cameraRef.current.scale;
    const newScale = Math.max(0.55, Math.min(2.1, oldScale * factor));
    const worldX = (cx - cameraRef.current.x) / oldScale;
    const worldY = (cy - cameraRef.current.y) / oldScale;
    applyCamera(cx - worldX * newScale, cy - worldY * newScale, newScale);
  };

  const panToWorldPoint = (wx: number, wy: number) => {
    const host = hostRef.current;
    if (!host) return;
    const scale = cameraRef.current.scale;
    applyCamera(host.clientWidth / 2 - wx * scale, host.clientHeight / 2 - wy * scale, scale);
  };

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    let destroyed = false;
    const app = new Application();
    appRef.current = app;

    const init = async () => {
      await app.init({
        backgroundAlpha: 0,
        backgroundColor: 0x041311,
        antialias: true,
        resolution: Math.min(window.devicePixelRatio || 1, 2),
        autoDensity: true,
        resizeTo: host,
      });

      if (destroyed) {
        app.destroy(true);
        return;
      }

      host.innerHTML = '';
      host.appendChild(app.canvas);
      app.canvas.style.display = 'block';
      app.canvas.style.width = '100%';
      app.canvas.style.height = '100%';

      // Layer 0: Starfield (fixed background with subtle twinkle)
      const starLayer = new Graphics();
      app.stage.addChild(starLayer);

      const stars = Array.from({ length: 160 }, (_, i) => {
        const seed = Math.sin(i * 127.1 + 311.7) * 43758.5453;
        const rx = seed - Math.floor(seed);
        const seed2 = Math.sin(i * 269.5 + 183.3) * 43758.5453;
        const ry = seed2 - Math.floor(seed2);
        const seed3 = Math.sin(i * 419.2 + 73.1) * 43758.5453;
        const rs = seed3 - Math.floor(seed3);
        return {
          x: rx,
          y: ry,
          size: rs > 0.88 ? 2.5 : rs > 0.55 ? 1.6 : 1,
          color: rs > 0.9 ? 0x7cf5d5 : rs > 0.75 ? 0x38bdf8 : rs > 0.68 ? 0xf5b041 : 0xb8ffeb,
          phase: rx * Math.PI * 2,
          speed: 0.8 + rs * 2.2,
        };
      });

      // Layer 1: World container (pan + zoom)
      const world = new Container();
      worldRef.current = world;
      app.stage.addChild(world);

      // Subtle blueprint grid behind station
      const gridG = new Graphics();
      gridG.setStrokeStyle({ width: 1, color: 0x1ef28a, alpha: 0.05 });
      for (let gx = -160; gx <= WORLD_W + 160; gx += 40) {
        gridG.moveTo(gx, -120).lineTo(gx, WORLD_H + 120);
      }
      for (let gy = -120; gy <= WORLD_H + 120; gy += 40) {
        gridG.moveTo(-160, gy).lineTo(WORLD_W + 160, gy);
      }
      gridG.stroke();
      world.addChild(gridG);

      // Nebula haze pools
      const nebula = new Graphics();
      nebula.circle(560, 340, 340).fill({ color: 0x1ef28a, alpha: 0.035 });
      nebula.circle(230, 370, 200).fill({ color: 0x38bdf8, alpha: 0.04 });
      nebula.circle(890, 360, 210).fill({ color: 0xe879f9, alpha: 0.04 });
      world.addChild(nebula);

      // Corridors container
      const corridorBase = new Graphics();
      const corridorPulse = new Graphics();
      world.addChild(corridorBase);
      world.addChild(corridorPulse);

      const roomById = new Map<RoomId, Room>();
      roomsRef.current.forEach((r) => roomById.set(r.id, r));

      const corridorPaths: Array<{ x1: number; y1: number; x2: number; y2: number; color: number }> = [];

      CORRIDORS.forEach(([aId, bId]) => {
        const a = roomById.get(aId);
        const b = roomById.get(bId);
        if (!a || !b) return;
        const x1 = a.x + a.w / 2;
        const y1 = a.y + a.h / 2;
        const x2 = b.x + b.w / 2;
        const y2 = b.y + b.h / 2;
        const color = hexToNum(a.accent);
        corridorPaths.push({ x1, y1, x2, y2, color });

        // Outer metallic hull
        corridorBase
          .moveTo(x1, y1)
          .lineTo(x2, y2)
          .stroke({ width: 22, color: 0x072420, alpha: 0.95 });
        // Borders
        corridorBase
          .moveTo(x1, y1)
          .lineTo(x2, y2)
          .stroke({ width: 24, color: 0x1ef28a, alpha: 0.25 });
        // Inner dark floor
        corridorBase
          .moveTo(x1, y1)
          .lineTo(x2, y2)
          .stroke({ width: 16, color: 0x041512, alpha: 0.98 });
        // Center guide rail
        corridorBase
          .moveTo(x1, y1)
          .lineTo(x2, y2)
          .stroke({ width: 1.5, color, alpha: 0.35 });
      });

      // Rooms layer
      const roomsLayer = new Container();
      world.addChild(roomsLayer);

      const animConveyors: Graphics[] = [];
      const roomFrames = new Map<
        RoomId,
        { glow: Graphics; border: Graphics; warn: Container; room: Room }
      >();

      let radarLine: Graphics | null = null;
      let radarCenter = { x: 0, y: 0 };
      let labRing: Graphics | null = null;
      let labCenter = { x: 0, y: 0 };
      let commsWave: Graphics | null = null;
      let commsCenter = { x: 0, y: 0 };

      const drawRoomInterior = (room: Room, g: Graphics) => {
        const { x, y, w, h } = room;
        const accent = hexToNum(room.accent);

        // Floor pixel tiles
        g.setStrokeStyle({ width: 1, color: accent, alpha: 0.08 });
        for (let tx = x + 20; tx < x + w; tx += 20) {
          g.moveTo(tx, y + 26).lineTo(tx, y + h);
        }
        for (let ty = y + 26; ty < y + h; ty += 20) {
          g.moveTo(x, ty).lineTo(x + w, ty);
        }
        g.stroke();

        // Specific room props
        if (room.id === 'bridge') {
          const cx = x + w / 2;
          const cy = y + h / 2 + 12;
          radarCenter = { x: cx, y: cy };
          // Curved command console
          g.roundRect(cx - 88, y + 36, 176, 18, 4).fill({ color: 0x0b362b }).stroke({ width: 1.5, color: accent, alpha: 0.8 });
          g.rect(cx - 72, y + 40, 26, 8).fill({ color: 0x1ef28a, alpha: 0.55 });
          g.rect(cx - 32, y + 40, 32, 8).fill({ color: 0x7cf5d5, alpha: 0.45 });
          g.rect(cx + 12, y + 40, 26, 8).fill({ color: 0x1ef28a, alpha: 0.55 });
          g.rect(cx + 48, y + 40, 22, 8).fill({ color: 0x38bdf8, alpha: 0.55 });
          // Holo radar table
          g.circle(cx, cy, 32).fill({ color: 0x06231c }).stroke({ width: 2, color: accent, alpha: 0.7 });
          g.circle(cx, cy, 20).stroke({ width: 1, color: 0x7cf5d5, alpha: 0.35 });
          g.circle(cx, cy, 9).stroke({ width: 1, color: 0x1ef28a, alpha: 0.4 });
          // Side stations
          g.rect(x + 14, y + 80, 22, 48).fill({ color: 0x0a2e25 }).stroke({ width: 1, color: accent, alpha: 0.55 });
          g.rect(x + w - 36, y + 80, 22, 48).fill({ color: 0x0a2e25 }).stroke({ width: 1, color: accent, alpha: 0.55 });
        } else if (room.id === 'factory1') {
          // Two conveyor belt tracks (amber)
          const belt1Y = y + 66;
          const belt2Y = y + 138;
          g.roundRect(x + 22, belt1Y, w - 44, 24, 3).fill({ color: 0x1d170b }).stroke({ width: 1.5, color: 0xf5b041, alpha: 0.8 });
          g.roundRect(x + 22, belt2Y, w - 44, 24, 3).fill({ color: 0x1d170b }).stroke({ width: 1.5, color: 0xf5b041, alpha: 0.8 });
          // Belt edge rollers
          for (let rx = x + 30; rx < x + w - 26; rx += 18) {
            g.moveTo(rx, belt1Y + 2).lineTo(rx, belt1Y + 22).stroke({ width: 1, color: 0xf5b041, alpha: 0.28 });
            g.moveTo(rx, belt2Y + 2).lineTo(rx, belt2Y + 22).stroke({ width: 1, color: 0xf5b041, alpha: 0.28 });
          }
          // Fabricator bays on top/bottom
          g.rect(x + 26, y + 36, 48, 22).fill({ color: 0x2b1e0a }).stroke({ width: 1, color: 0xf5b041, alpha: 0.7 });
          g.rect(x + 90, y + 36, 56, 22).fill({ color: 0x2b1e0a }).stroke({ width: 1, color: 0xf5b041, alpha: 0.7 });
          g.rect(x + w - 82, y + 172, 58, 24).fill({ color: 0x2b1e0a }).stroke({ width: 1, color: 0xf5b041, alpha: 0.7 });
          // Pressurized hazard stripe
          for (let hx = x + 28; hx < x + 132; hx += 12) {
            g.rect(hx, y + h - 18, 6, 6).fill({ color: 0xf5b041, alpha: 0.4 });
          }
        } else if (room.id === 'research') {
          const cx = x + w / 2;
          const cy = y + h / 2 + 12;
          labCenter = { x: cx, y: cy };
          // Server racks
          for (let i = 0; i < 3; i++) {
            g.rect(x + 18 + i * 28, y + 40, 20, 44).fill({ color: 0x072033 }).stroke({ width: 1, color: 0x38bdf8, alpha: 0.65 });
            g.rect(x + 22 + i * 28, y + 48, 12, 3).fill({ color: 0x38bdf8, alpha: 0.8 });
            g.rect(x + 22 + i * 28, y + 56, 8, 3).fill({ color: 0x7cf5d5, alpha: 0.7 });
          }
          // Holo globe platform
          g.circle(cx + 28, cy + 8, 34).fill({ color: 0x061f30 }).stroke({ width: 1.8, color: 0x38bdf8, alpha: 0.8 });
          g.ellipse(cx + 28, cy + 8, 32, 12).stroke({ width: 1, color: 0x7dd3fc, alpha: 0.4 });
          g.ellipse(cx + 28, cy + 8, 12, 32).stroke({ width: 1, color: 0x7dd3fc, alpha: 0.4 });
          // Desk bottom left
          g.roundRect(x + 20, y + h - 42, 74, 20, 3).fill({ color: 0x0a2538 }).stroke({ width: 1, color: 0x38bdf8, alpha: 0.55 });
        } else if (room.id === 'factory2') {
          // Studio dual monitors & synth deck (magenta)
          g.roundRect(x + 20, y + 40, 90, 26, 3).fill({ color: 0x260c2d }).stroke({ width: 1.5, color: 0xe879f9, alpha: 0.75 });
          g.rect(x + 26, y + 46, 36, 14).fill({ color: 0xe879f9, alpha: 0.25 }).stroke({ width: 1, color: 0xf0abfc, alpha: 0.7 });
          g.rect(x + 68, y + 46, 36, 14).fill({ color: 0x38bdf8, alpha: 0.25 }).stroke({ width: 1, color: 0x7dd3fc, alpha: 0.7 });
          // Pixel art canvas bay
          g.roundRect(x + w - 98, y + 42, 76, 62, 3).fill({ color: 0x1e0924 }).stroke({ width: 1.5, color: 0xe879f9, alpha: 0.7 });
          for (let px = 0; px < 4; px++) {
            for (let py = 0; py < 3; py++) {
              g.rect(x + w - 88 + px * 15, y + 52 + py * 15, 11, 11).fill({
                color: (px + py) % 2 === 0 ? 0xe879f9 : 0x7cf5d5,
                alpha: 0.35 + ((px * 3 + py) % 3) * 0.15,
              });
            }
          }
          // Audio synth rack
          g.roundRect(x + 22, y + h - 48, 120, 26, 3).fill({ color: 0x260c2d }).stroke({ width: 1.2, color: 0xd946ef, alpha: 0.7 });
          for (let b = 0; b < 8; b++) {
            const bh = 6 + ((b * 7) % 14);
            g.rect(x + 30 + b * 13, y + h - 26 - bh, 7, bh).fill({ color: 0xf0abfc, alpha: 0.55 });
          }
        } else if (room.id === 'warroom') {
          g.roundRect(x + 42, y + 54, w - 84, h - 84, 6).fill({ color: 0x072624 }).stroke({ width: 1.6, color: 0x2dd4bf, alpha: 0.75 });
          g.moveTo(x + 56, y + 84).lineTo(x + w - 56, y + 84).stroke({ width: 1, color: 0x5eead4, alpha: 0.4 });
          g.circle(x + w / 2, y + h / 2 + 12, 16).stroke({ width: 1.2, color: 0x2dd4bf, alpha: 0.55 });
        } else if (room.id === 'publishing') {
          g.roundRect(x + 26, y + 48, 72, 26, 3).fill({ color: 0x0b261d }).stroke({ width: 1.2, color: 0x34d399, alpha: 0.7 });
          // Launch airlock chute
          g.roundRect(x + w - 78, y + 48, 52, 68, 4).fill({ color: 0x291509 }).stroke({ width: 1.6, color: 0xff7a1a, alpha: 0.75 });
          g.circle(x + w - 52, y + 82, 14).stroke({ width: 2, color: 0xff7a1a, alpha: 0.7 });
        } else if (room.id === 'treasury') {
          g.roundRect(x + 22, y + 46, 56, 70, 3).fill({ color: 0x251c08 }).stroke({ width: 1.4, color: 0xfbbf24, alpha: 0.7 });
          // Bar chart
          [18, 32, 26, 42, 50].forEach((bh, i) => {
            g.rect(x + 100 + i * 16, y + 108 - bh, 10, bh).fill({ color: 0xfbbf24, alpha: 0.65 });
          });
        } else if (room.id === 'archives') {
          for (let i = 0; i < 4; i++) {
            g.rect(x + 22 + i * 44, y + 46, 30, 74).fill({ color: 0x131633 }).stroke({ width: 1.2, color: 0x818cf8, alpha: 0.7 });
            g.rect(x + 28 + i * 44, y + 58, 18, 4).fill({ color: 0x818cf8, alpha: 0.75 });
            g.rect(x + 28 + i * 44, y + 70, 14, 4).fill({ color: 0x7cf5d5, alpha: 0.5 });
          }
        } else if (room.id === 'comms') {
          const cx = x + w / 2;
          const cy = y + h / 2 + 12;
          commsCenter = { x: cx, y: cy };
          g.circle(cx, cy, 18).fill({ color: 0x06232a }).stroke({ width: 1.6, color: 0x22d3ee, alpha: 0.8 });
          g.circle(cx, cy, 6).fill({ color: 0x22d3ee, alpha: 0.85 });
        } else if (room.id === 'quarters') {
          // 4 bunks
          for (let i = 0; i < 2; i++) {
            g.roundRect(x + 18, y + 42 + i * 42, 52, 28, 3).fill({ color: 0x09241e }).stroke({ width: 1, color: 0x6ee7b7, alpha: 0.55 });
            g.roundRect(x + w - 70, y + 42 + i * 42, 52, 28, 3).fill({ color: 0x09241e }).stroke({ width: 1, color: 0x6ee7b7, alpha: 0.55 });
          }
          g.circle(x + w / 2, y + h / 2 + 10, 14).fill({ color: 0x0d2f27 }).stroke({ width: 1, color: 0x6ee7b7, alpha: 0.5 });
        }
      };

      const titleStyle = new TextStyle({
        fontFamily: 'IBM Plex Mono, monospace',
        fontSize: 11,
        fontWeight: '700',
        fill: '#c5fff0',
        letterSpacing: 1.2,
      });

      const codeStyle = new TextStyle({
        fontFamily: 'IBM Plex Mono, monospace',
        fontSize: 9,
        fill: '#7cf5d5',
        letterSpacing: 0.8,
      });

      roomsRef.current.forEach((room) => {
        const roomGroup = new Container();
        roomGroup.eventMode = 'static';
        roomGroup.cursor = 'pointer';

        const accent = hexToNum(room.accent);

        // Soft outer glow
        const glow = new Graphics();
        glow.roundRect(room.x - 5, room.y - 5, room.w + 10, room.h + 10, 8).fill({
          color: room.status === 'alert' ? 0xff7a1a : accent,
          alpha: room.status === 'alert' ? 0.14 : 0.08,
        });
        roomGroup.addChild(glow);

        // Base room slab
        const base = new Graphics();
        base.roundRect(room.x, room.y, room.w, room.h, 5).fill({ color: 0x061916, alpha: 0.96 });
        // Header strip
        base.roundRect(room.x + 1, room.y + 1, room.w - 2, 24, 4).fill({ color: accent, alpha: 0.16 });
        drawRoomInterior(room, base);
        roomGroup.addChild(base);

        // Double border frame
        const border = new Graphics();
        const drawBorder = (colorNum: number, alpha = 0.95) => {
          border.clear();
          border.roundRect(room.x, room.y, room.w, room.h, 5).stroke({ width: 2, color: colorNum, alpha });
          border
            .roundRect(room.x + 4, room.y + 4, room.w - 8, room.h - 8, 3)
            .stroke({ width: 1, color: colorNum, alpha: alpha * 0.35 });
        };
        drawBorder(room.status === 'alert' ? 0xff7a1a : accent);
        roomGroup.addChild(border);

        // Room label
        const label = new Text({ text: room.name, style: titleStyle });
        label.position.set(room.x + 10, room.y + 6);
        roomGroup.addChild(label);

        const code = new Text({ text: room.code, style: codeStyle });
        code.alpha = 0.72;
        code.position.set(room.x + room.w - code.width - 10, room.y + 7);
        roomGroup.addChild(code);

        // Conveyor animated crates for Factory 1
        if (room.id === 'factory1') {
          const crates = new Graphics();
          roomGroup.addChild(crates);
          animConveyors.push(crates);
        }

        // Warning triangle container (visible when room.status === 'alert')
        const warn = new Container();
        const tri = new Graphics();
        tri
          .moveTo(0, -14)
          .lineTo(14, 10)
          .lineTo(-14, 10)
          .closePath()
          .fill({ color: 0xff7a1a })
          .stroke({ width: 2, color: 0xffe5cc });
        const bang = new Text({
          text: '!',
          style: new TextStyle({
            fontFamily: 'IBM Plex Mono, monospace',
            fontSize: 13,
            fontWeight: '700',
            fill: '#041311',
          }),
        });
        bang.anchor.set(0.5);
        bang.position.set(0, 2);
        warn.addChild(tri, bang);
        warn.position.set(room.x + room.w - 22, room.y - 6);
        warn.visible = room.status === 'alert';
        roomGroup.addChild(warn);

        roomGroup.on('pointerover', () => {
          setHoveredRoom(roomsRef.current.find((r) => r.id === room.id) || room);
          glow.alpha = 1.65;
        });
        roomGroup.on('pointerout', () => {
          setHoveredRoom(null);
          glow.alpha = 1;
        });
        roomGroup.on('pointerup', () => {
          if (!dragRef.current.moved) {
            onSelectRoomRef.current(room.id);
          }
        });

        roomsLayer.addChild(roomGroup);
        roomFrames.set(room.id, { glow, border, warn, room });
      });

      // Dynamic overlays for radar / holo / comms
      radarLine = new Graphics();
      labRing = new Graphics();
      commsWave = new Graphics();
      world.addChild(radarLine, labRing, commsWave);

      // Agent sprites layer
      const agentLayer = new Container();
      world.addChild(agentLayer);

      const agentNameStyle = new TextStyle({
        fontFamily: 'IBM Plex Mono, monospace',
        fontSize: 8.5,
        fontWeight: '700',
        fill: '#c5fff0',
        letterSpacing: 0.4,
      });

      const bubbleTextStyle = new TextStyle({
        fontFamily: 'IBM Plex Mono, monospace',
        fontSize: 8.5,
        fill: '#041311',
        fontWeight: '600',
      });

      const agentStates: AgentSpriteState[] = [];

      agentsRef.current.forEach((agent, idx) => {
        const room = roomById.get(agent.roomId);
        if (!room) return;

        const c = new Container();
        const padX = 28;
        const padTop = 44;
        const padBot = 24;
        const startX = room.x + padX + ((idx * 53) % Math.max(40, room.w - padX * 2));
        const startY = room.y + padTop + ((idx * 37) % Math.max(40, room.h - padTop - padBot));

        const body = new Graphics();
        const color = hexToNum(agent.spriteColor);
        // Shadow
        body.ellipse(0, 10, 7, 3).fill({ color: 0x000000, alpha: 0.55 });
        // Pixel legs
        body.rect(-4, 5, 3, 5).fill({ color: 0x0f2d28 });
        body.rect(1, 5, 3, 5).fill({ color: 0x0f2d28 });
        // Torso
        body.rect(-5, -3, 10, 8).fill({ color }).stroke({ width: 1, color: 0x041311 });
        // Head
        body.rect(-4, -10, 8, 7).fill({ color: 0xc5fff0 }).stroke({ width: 1, color: 0x041311 });
        // Glowing visor
        body.rect(-3, -8, 6, 3).fill({ color: agent.status === 'blocked' ? 0xff7a1a : color });
        // Antenna
        body.rect(-1, -13, 2, 3).fill({ color: agent.status === 'blocked' ? 0xff7a1a : 0x1ef28a });
        c.addChild(body);

        const nm = new Text({ text: agent.name, style: agentNameStyle });
        nm.anchor.set(0.5, 0);
        nm.position.set(0, 12);
        c.addChild(nm);

        // Speech bubble
        const bubble = new Container();
        const bubbleBg = new Graphics();
        const bubbleText = new Text({ text: agent.bubbleText, style: bubbleTextStyle });
        const bw = bubbleText.width + 12;
        const bh = 16;
        bubbleBg
          .roundRect(-bw / 2, -bh, bw, bh, 3)
          .fill({ color: agent.status === 'blocked' ? 0xff7a1a : 0x7cf5d5, alpha: 0.96 })
          .stroke({ width: 1, color: 0x041311 });
        // Pointer notch
        bubbleBg
          .moveTo(-3, 0)
          .lineTo(3, 0)
          .lineTo(0, 4)
          .closePath()
          .fill({ color: agent.status === 'blocked' ? 0xff7a1a : 0x7cf5d5, alpha: 0.96 });
        bubbleText.anchor.set(0.5, 0.5);
        bubbleText.position.set(0, -bh / 2);
        bubble.addChild(bubbleBg, bubbleText);
        bubble.position.set(0, -17);
        bubble.visible = false;
        c.addChild(bubble);

        c.position.set(startX, startY);
        agentLayer.addChild(c);

        agentStates.push({
          agent,
          container: c,
          body,
          bubble,
          bubbleBg,
          bubbleText,
          x: startX,
          y: startY,
          tx: startX,
          ty: startY,
          waitTimer: (idx % 5) * 0.8,
          phase: idx * 0.9,
        });
      });

      // Fit initially
      fitView();

      let elapsed = 0;
      let bubbleCursor = 0;
      let bubbleClock = 0;

      // Update ticker
      app.ticker.add((ticker) => {
        const dt = Math.min(ticker.deltaMS / 1000, 0.05);
        elapsed += dt;
        bubbleClock += dt;

        // Twinkling starfield
        starLayer.clear();
        const sw = app.screen.width;
        const sh = app.screen.height;
        for (let i = 0; i < stars.length; i++) {
          const s = stars[i];
          const alpha = 0.25 + 0.65 * (0.5 + 0.5 * Math.sin(elapsed * s.speed + s.phase));
          starLayer.rect(s.x * sw, s.y * sh, s.size, s.size).fill({ color: s.color, alpha });
        }

        // Animated corridor energy pulses
        corridorPulse.clear();
        corridorPaths.forEach((p, i) => {
          const t = (elapsed * 0.45 + i * 0.23) % 1;
          const px = p.x1 + (p.x2 - p.x1) * t;
          const py = p.y1 + (p.y2 - p.y1) * t;
          corridorPulse.circle(px, py, 3).fill({ color: p.color, alpha: 0.85 });
          corridorPulse.circle(px, py, 6).fill({ color: p.color, alpha: 0.22 });
        });

        // Bridge radar sweep
        if (radarLine) {
          const ang = elapsed * 1.4;
          radarLine.clear();
          radarLine
            .moveTo(radarCenter.x, radarCenter.y)
            .lineTo(radarCenter.x + Math.cos(ang) * 30, radarCenter.y + Math.sin(ang) * 30)
            .stroke({ width: 2, color: 0x1ef28a, alpha: 0.9 });
          radarLine.circle(radarCenter.x + Math.cos(ang * 0.7) * 14, radarCenter.y + Math.sin(ang * 0.7) * 14, 2).fill({ color: 0x7cf5d5, alpha: 0.9 });
        }

        // Research Lab rotating holo ring
        if (labRing) {
          labRing.clear();
          const pulse = 18 + Math.sin(elapsed * 2.5) * 8;
          labRing.circle(labCenter.x + 28, labCenter.y + 8, pulse).stroke({ width: 1.5, color: 0x38bdf8, alpha: 0.45 });
        }

        // Comms expanding wave
        if (commsWave) {
          commsWave.clear();
          const wave = (elapsed * 26) % 52;
          commsWave.circle(commsCenter.x, commsCenter.y, wave).stroke({
            width: 1.5,
            color: 0x22d3ee,
            alpha: Math.max(0, 1 - wave / 52) * 0.7,
          });
        }

        // Factory 1 animated conveyor crates
        animConveyors.forEach((cratesG) => {
          cratesG.clear();
          const f1 = roomById.get('factory1');
          if (!f1) return;
          const span = f1.w - 64;
          for (let i = 0; i < 4; i++) {
            const prog = (elapsed * 0.16 + i * 0.25) % 1;
            const cx1 = f1.x + 28 + prog * span;
            const cx2 = f1.x + f1.w - 40 - prog * span;
            // Top belt: shirt/box crates
            cratesG.rect(cx1, f1.y + 71, 14, 14).fill({ color: 0xf5b041 }).stroke({ width: 1, color: 0x041311 });
            cratesG.rect(cx1 + 3, f1.y + 74, 8, 8).fill({ color: 0xfef3c7, alpha: 0.65 });
            // Bottom belt: sealed parcels moving left
            cratesG.rect(cx2, f1.y + 143, 16, 14).fill({ color: i % 2 === 0 ? 0x1ef28a : 0x7cf5d5, alpha: 0.85 }).stroke({ width: 1, color: 0x041311 });
          }
        });

        // Sync room alert state dynamically
        roomsRef.current.forEach((r) => {
          const entry = roomFrames.get(r.id);
          if (!entry) return;
          const isAlert = r.status === 'alert';
          entry.warn.visible = isAlert;
          if (isAlert) {
            const blink = 0.55 + 0.45 * Math.sin(elapsed * 6.5);
            entry.warn.alpha = blink;
            entry.border.clear();
            entry.border.roundRect(r.x, r.y, r.w, r.h, 5).stroke({ width: 2.5, color: 0xff7a1a, alpha: blink });
            entry.border.roundRect(r.x + 4, r.y + 4, r.w - 8, r.h - 8, 3).stroke({ width: 1, color: 0xff7a1a, alpha: blink * 0.4 });
            entry.glow.clear();
            entry.glow.roundRect(r.x - 6, r.y - 6, r.w + 12, r.h + 12, 9).fill({ color: 0xff7a1a, alpha: 0.08 + blink * 0.14 });
          } else {
            const col = hexToNum(r.accent);
            entry.border.clear();
            entry.border.roundRect(r.x, r.y, r.w, r.h, 5).stroke({ width: 2, color: col, alpha: 0.92 });
            entry.border.roundRect(r.x + 4, r.y + 4, r.w - 8, r.h - 8, 3).stroke({ width: 1, color: col, alpha: 0.32 });
            entry.glow.clear();
            entry.glow.roundRect(r.x - 5, r.y - 5, r.w + 10, r.h + 10, 8).fill({ color: col, alpha: 0.08 });
          }
        });

        // Cycle speech bubbles (always keep blocked agent bubble visible + 2 rotating active bubbles)
        if (bubbleClock > 3.2) {
          bubbleClock = 0;
          bubbleCursor = (bubbleCursor + 1) % agentStates.length;
        }

        // Move agents gently inside their rooms
        agentStates.forEach((st, idx) => {
          const room = roomById.get(st.agent.roomId);
          if (!room) return;
          const liveAgent = agentsRef.current.find((a) => a.id === st.agent.id);
          if (liveAgent && liveAgent.bubbleText !== st.bubbleText.text) {
            st.bubbleText.text = liveAgent.bubbleText;
          }

          if (st.waitTimer > 0) {
            st.waitTimer -= dt;
          } else {
            const dx = st.tx - st.x;
            const dy = st.ty - st.y;
            const dist = Math.hypot(dx, dy);
            if (dist < 2) {
              st.tx = room.x + 28 + Math.random() * Math.max(20, room.w - 56);
              st.ty = room.y + 44 + Math.random() * Math.max(20, room.h - 68);
              st.waitTimer = 1.6 + Math.random() * 2.8;
            } else {
              const spd = liveAgent?.status === 'blocked' ? 8 : 22;
              st.x += (dx / dist) * spd * dt;
              st.y += (dy / dist) * spd * dt;
            }
          }

          const bob = Math.sin(elapsed * 5 + st.phase) * (st.waitTimer > 0 ? 0.6 : 1.5);
          st.container.position.set(st.x, st.y);
          st.body.position.set(0, bob);

          const isBlocked = liveAgent?.status === 'blocked';
          const isShown =
            isBlocked ||
            idx === bubbleCursor ||
            idx === (bubbleCursor + 7) % agentStates.length ||
            idx === (bubbleCursor + 14) % agentStates.length;
          st.bubble.visible = isShown;
        });
      });

      const ro = new ResizeObserver(() => {
        syncCamHud();
      });
      ro.observe(host);
      (app as unknown as { __ro?: ResizeObserver }).__ro = ro;
    };

    init();

    return () => {
      destroyed = true;
      const appInstance = appRef.current as (Application & { __ro?: ResizeObserver }) | null;
      appInstance?.__ro?.disconnect();
      if (appRef.current) {
        try {
          appRef.current.destroy(true);
        } catch {
          // ignore cleanup race
        }
        appRef.current = null;
      }
    };
  }, []);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    dragRef.current = {
      active: true,
      moved: false,
      startX: e.clientX,
      startY: e.clientY,
      camX: cameraRef.current.x,
      camY: cameraRef.current.y,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.active) return;
    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;
    if (Math.hypot(dx, dy) > 5) {
      dragRef.current.moved = true;
    }
    applyCamera(dragRef.current.camX + dx, dragRef.current.camY + dy);
  };

  const handlePointerUp = () => {
    dragRef.current.active = false;
    setTimeout(() => {
      dragRef.current.moved = false;
    }, 20);
  };

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    e.preventDefault();
    const host = hostRef.current;
    if (!host) return;
    const rect = host.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;
    const oldScale = cameraRef.current.scale;
    const factor = e.deltaY < 0 ? 1.12 : 0.89;
    const newScale = Math.max(0.55, Math.min(2.1, oldScale * factor));
    const worldX = (mx - cameraRef.current.x) / oldScale;
    const worldY = (my - cameraRef.current.y) / oldScale;
    applyCamera(mx - worldX * newScale, my - worldY * newScale, newScale);
  };

  // Minimap viewport calculation
  const miniW = 196;
  const miniH = 128;
  const msX = miniW / WORLD_W;
  const msY = miniH / WORLD_H;
  const vpX = Math.max(0, (-camHud.x / camHud.scale) * msX);
  const vpY = Math.max(0, (-camHud.y / camHud.scale) * msY);
  const vpW = Math.min(miniW, (camHud.vw / camHud.scale) * msX);
  const vpH = Math.min(miniH, (camHud.vh / camHud.scale) * msY);

  const alertRooms = rooms.filter((r) => r.status === 'alert');

  return (
    <div className="relative w-full h-full overflow-hidden bg-[#041311]">
      {/* PixiJS canvas host */}
      <div
        ref={hostRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={handlePointerUp}
        onWheel={handleWheel}
        className="w-full h-full cursor-grab active:cursor-grabbing"
      />

      {/* Top-left map HUD banner */}
      <div className="pointer-events-none absolute top-3 left-3 flex items-center gap-2">
        <div className="terminal-panel px-2.5 py-1 text-[10px] tracking-widest text-[#c5fff0] uppercase">
          DECK SCHEMATIC // LIVE SECTOR MAP
        </div>
        {alertRooms.length > 0 && (
          <button
            onClick={() => onSelectRoom(alertRooms[0].id)}
            className="pointer-events-auto terminal-btn-alert px-2.5 py-1 text-[10px] font-semibold flex items-center gap-1.5 animate-pulse-alert"
          >
            <AlertTriangle className="w-3.5 h-3.5" />
            {alertRooms[0].name}: ACTION REQUIRED
          </button>
        )}
      </div>

      {/* Hover room tooltip */}
      {hoveredRoom && (
        <div className="pointer-events-none absolute top-12 left-3 w-64 terminal-panel px-3 py-2 text-[11px] z-10">
          <div className="flex items-center justify-between mb-1">
            <span className="font-bold tracking-wider" style={{ color: hoveredRoom.accent }}>
              {hoveredRoom.name}
            </span>
            <span className="text-[10px] text-[#3d9981]">{hoveredRoom.code}</span>
          </div>
          <p className="text-[10px] text-[#7cf5d5]/90 leading-snug mb-1.5">
            {hoveredRoom.roomFunction}
          </p>
          <div className="flex items-center justify-between text-[10px] border-t border-[#1ef28a]/25 pt-1">
            <span>
              CREW: <b className="text-[#c5fff0]">{agents.filter((a) => a.roomId === hoveredRoom.id).length}</b>
            </span>
            <span>
              CONF: <b className="text-[#c5fff0]">{hoveredRoom.confidence}%</b>
            </span>
            <span className="text-[#1ef28a]">[CLICK OPEN]</span>
          </div>
          {hoveredRoom.alertMessage && (
            <div className="mt-1.5 text-[10px] text-[#ff7a1a] font-semibold">
              ▲ {hoveredRoom.alertMessage}
            </div>
          )}
        </div>
      )}

      {/* Quick zoom controls (bottom left) */}
      <div className="absolute bottom-3 left-3 flex items-center gap-1.5 z-10">
        <button onClick={() => zoomBy(1.18)} className="terminal-btn px-2 py-1.5 text-[11px]" title="Zoom In">
          <Plus className="w-3.5 h-3.5" />
        </button>
        <button onClick={() => zoomBy(0.84)} className="terminal-btn px-2 py-1.5 text-[11px]" title="Zoom Out">
          <Minus className="w-3.5 h-3.5" />
        </button>
        <button onClick={fitView} className="terminal-btn px-2.5 py-1 text-[10px] flex items-center gap-1" title="Reset View">
          <Crosshair className="w-3 h-3" />
          RESET
        </button>
        <div className="terminal-card px-2 py-1 text-[10px] text-[#7cf5d5]">
          {Math.round(camHud.scale * 100)}%
        </div>
      </div>

      {/* Minimap (bottom right) */}
      <div className="absolute bottom-3 right-3 terminal-panel p-1.5 z-10 bg-[#041311]/95">
        <div className="flex items-center justify-between text-[9px] text-[#3d9981] uppercase tracking-widest mb-1 px-0.5">
          <span>MINIMAP</span>
          <span>10 ROOMS</span>
        </div>
        <svg
          width={miniW}
          height={miniH}
          className="bg-[#020b09] border border-[#1ef28a]/35 cursor-crosshair block"
          onClick={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            const wx = (e.clientX - rect.left) / msX;
            const wy = (e.clientY - rect.top) / msY;
            panToWorldPoint(wx, wy);
          }}
        >
          {/* Corridors */}
          {CORRIDORS.map(([aId, bId]) => {
            const a = rooms.find((r) => r.id === aId);
            const b = rooms.find((r) => r.id === bId);
            if (!a || !b) return null;
            return (
              <line
                key={`${aId}-${bId}`}
                x1={(a.x + a.w / 2) * msX}
                y1={(a.y + a.h / 2) * msY}
                x2={(b.x + b.w / 2) * msX}
                y2={(b.y + b.h / 2) * msY}
                stroke="#1ef28a"
                strokeOpacity={0.28}
                strokeWidth={2}
              />
            );
          })}
          {/* Rooms */}
          {rooms.map((r) => (
            <rect
              key={r.id}
              x={r.x * msX}
              y={r.y * msY}
              width={r.w * msX}
              height={r.h * msY}
              fill={r.status === 'alert' ? '#ff7a1a' : r.accent}
              fillOpacity={r.status === 'alert' ? 0.55 : 0.28}
              stroke={r.status === 'alert' ? '#ff7a1a' : r.accent}
              strokeWidth={1}
            />
          ))}
          {/* Agent dots */}
          {agents.map((a, i) => {
            const r = rooms.find((rm) => rm.id === a.roomId);
            if (!r) return null;
            const ax = (r.x + 25 + ((i * 41) % Math.max(20, r.w - 50))) * msX;
            const ay = (r.y + 38 + ((i * 29) % Math.max(20, r.h - 56))) * msY;
            return <circle key={a.id} cx={ax} cy={ay} r={1.8} fill="#c5fff0" />;
          })}
          {/* Viewport box */}
          <rect
            x={vpX}
            y={vpY}
            width={Math.max(12, vpW)}
            height={Math.max(10, vpH)}
            fill="none"
            stroke="#1ef28a"
            strokeWidth={1.2}
            strokeDasharray="3 2"
          />
        </svg>
      </div>
    </div>
  );
};
