import type { RoomId, StationState } from '../types/station';

const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';
const WS_URL = import.meta.env.VITE_WS_URL || 'ws://localhost:8000/ws';

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { 'Content-Type': 'application/json', ...(options?.headers || {}) },
    ...options,
  });
  if (!res.ok) {
    throw new Error(`API ${path} failed: ${res.status}`);
  }
  return res.json() as Promise<T>;
}

export const stationApi = {
  getState: () => request<StationState>('/api/state'),
  toggleMode: () => request<StationState>('/api/mode/toggle', { method: 'POST' }),
  sendChat: (text: string) =>
    request<StationState>('/api/chat', {
      method: 'POST',
      body: JSON.stringify({ text }),
    }),
  decideApproval: (approvalId: string, approve: boolean) =>
    request<StationState>(`/api/approvals/${approvalId}`, {
      method: 'POST',
      body: JSON.stringify({ approve }),
    }),
  runCommanderSweep: () =>
    request<StationState>('/api/commander/sweep', { method: 'POST' }),
  logFiverrOrder: (item: string, amount: number) =>
    request<StationState>('/api/orders/fiverr', {
      method: 'POST',
      body: JSON.stringify({ item, amount }),
    }),
  factoryAction: (roomId: RoomId, action: string, scope: string) =>
    request<StationState>('/api/factory/action', {
      method: 'POST',
      body: JSON.stringify({ roomId, action, scope }),
    }),
  factory1Advance: (shopId: string) =>
    request<StationState>(`/api/factory1/${shopId}/advance`, { method: 'POST' }),
  factory1Action: (shopId: string, action: string) =>
    request<StationState>(`/api/factory1/${shopId}/action/${action}`, { method: 'POST' }),
  factory2Advance: (modId: string) =>
    request<StationState>(`/api/factory2/${modId}/advance`, { method: 'POST' }),
  factory2Action: (modId: string, action: string) =>
    request<StationState>(`/api/factory2/${modId}/action/${action}`, { method: 'POST' }),
  factory2ThumbnailIntake: (payload: {
    topic: string;
    photoNotes: string;
    titleText: string;
    style: string;
  }) =>
    request<StationState>('/api/factory2/thumbnails/intake', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  factory2GameAssetsSpec: (payload: {
    packName: string;
    gridSize: string;
    theme: string;
    palette: string;
    spriteCount: number;
  }) =>
    request<StationState>('/api/factory2/game_assets/spec', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  factory2UpdateMeta: (modId: string, meta: Record<string, string | boolean>) =>
    request<StationState>(`/api/factory2/${modId}/meta`, {
      method: 'POST',
      body: JSON.stringify({ meta }),
    }),
  researchDirective: (topicLabel: string, directive: string) =>
    request<StationState>('/api/research/directive', {
      method: 'POST',
      body: JSON.stringify({ topicLabel, directive }),
    }),
  researchHandoff: (topicLabel: string, targetFactory: string) =>
    request<StationState>('/api/research/handoff', {
      method: 'POST',
      body: JSON.stringify({ topicLabel, targetFactory }),
    }),
  createTask: (title: string, roomId: RoomId, agentId: string, priority: 'P1' | 'P2' | 'P3' = 'P2') =>
    request<StationState>('/api/tasks', {
      method: 'POST',
      body: JSON.stringify({ title, roomId, agentId, priority }),
    }),
};

export function connectStationWebSocket(
  onSnapshot: (state: StationState) => void,
  onStatus: (connected: boolean) => void
): () => void {
  let ws: WebSocket | null = null;
  let closed = false;
  let reconnectTimer: number | null = null;

  const connect = () => {
    if (closed) return;
    try {
      ws = new WebSocket(WS_URL);
      ws.onopen = () => {
        onStatus(true);
      };
      ws.onmessage = (evt) => {
        try {
          const payload = JSON.parse(evt.data);
          if (payload?.type === 'snapshot' && payload.data) {
            onSnapshot(payload.data as StationState);
          }
        } catch {
          // ignore malformed message
        }
      };
      ws.onclose = () => {
        onStatus(false);
        if (!closed) {
          reconnectTimer = window.setTimeout(connect, 3000);
        }
      };
      ws.onerror = () => {
        ws?.close();
      };
    } catch {
      onStatus(false);
      if (!closed) {
        reconnectTimer = window.setTimeout(connect, 3000);
      }
    }
  };

  connect();

  return () => {
    closed = true;
    if (reconnectTimer !== null) window.clearTimeout(reconnectTimer);
    ws?.close();
  };
}
