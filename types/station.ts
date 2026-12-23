export type RoomId =
  | 'bridge'
  | 'research'
  | 'factory1'
  | 'factory2'
  | 'warroom'
  | 'publishing'
  | 'treasury'
  | 'archives'
  | 'comms'
  | 'quarters';

export type BottomTabId =
  | 'rooms'
  | 'agents'
  | 'tasks'
  | 'milestones'
  | 'stats'
  | 'feedback'
  | 'logs';

export type CenterView =
  | { type: 'map' }
  | { type: 'room'; roomId: RoomId }
  | { type: 'agent'; agentId: string }
  | { type: 'tab'; tab: BottomTabId };

export type StationMode = 'MANUAL' | 'AUTOPILOT';

export type AgentStatus = 'active' | 'working' | 'waiting' | 'blocked' | 'idle';

export type AgentClass =
  | 'COMMANDER'
  | 'STRATEGIST'
  | 'ANALYST'
  | 'FABRICATOR'
  | 'CREATIVE'
  | 'SENTINEL'
  | 'OPERATOR';

export interface Agent {
  id: string;
  name: string;
  roomId: RoomId;
  agentClass: AgentClass;
  model: string;
  role: string;
  currentTask: string;
  missionStatement: string;
  progress: number;
  load: number;
  drift: number;
  status: AgentStatus;
  memoryNote: string;
  bubbleText: string;
  spriteColor: string;
  tasksCompleted: number;
  apiCostToday: number;
}

export interface Room {
  id: RoomId;
  name: string;
  shortName: string;
  code: string;
  accent: string;
  roomFunction: string;
  status: 'nominal' | 'active' | 'alert' | 'standby';
  alertMessage?: string;
  revenue: number;
  confidence: number;
  liveWorkflows: number;
  ordersToday: number;
  // Map layout coordinates in world units
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface Workflow {
  id: string;
  name: string;
  roomId: RoomId;
  ownerAgentId: string;
  status: 'live' | 'paused' | 'blocked' | 'queued';
  progress: number;
  linkedTo?: string;
}

export interface Task {
  id: string;
  title: string;
  roomId: RoomId;
  agentId: string;
  status: 'running' | 'queued' | 'blocked' | 'done';
  priority: 'P1' | 'P2' | 'P3';
  progress: number;
  costUsd: number;
  createdAt: string;
  note?: string;
}

export interface Mission {
  id: string;
  title: string;
  ownerId: string;
  roomId: RoomId;
  status: 'active' | 'waiting' | 'done';
  progress: number;
  priority: 'HIGH' | 'MED' | 'LOW';
  eta: string;
}

export interface ChatMessage {
  id: string;
  sender: string;
  role?: string;
  roomId?: RoomId;
  text: string;
  timestamp: string;
  isUser?: boolean;
  tone?: 'normal' | 'alert' | 'command' | 'success';
}

export interface StationEvent {
  id: string;
  timestamp: string;
  roomId: RoomId;
  agentName: string;
  level: 'info' | 'warn' | 'alert' | 'ok';
  message: string;
  costUsd?: number;
}

export interface DailyObjective {
  id: string;
  title: string;
  current: number;
  target: number;
  unit: string;
  xpReward: number;
}

export interface Product {
  id: string;
  shop: Factory1ShopId;
  title: string;
  price: number;
  marginPct: number;
  status: 'draft' | 'qc_pending' | 'approved' | 'live';
  confidence: number;
  printPartner: string;
  aiDisclosed: boolean;
}

export interface Order {
  id: string;
  channel: 'Etsy' | 'Fiverr';
  item: string;
  amount: number;
  status: 'intake' | 'in_progress' | 'awaiting_approval' | 'delivered';
  timestamp: string;
}

export interface RevenueEntry {
  day: string;
  etsy: number;
  fiverr: number;
  apiCost: number;
}

export interface ApprovalItem {
  id: string;
  type: 'publish_listing' | 'deliver_order' | 'cost_cap' | 'commander_directive';
  title: string;
  roomId: RoomId;
  agentName: string;
  detail: string;
  impact: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: string;
}

export interface ApiCostEntry {
  id: string;
  timestamp: string;
  agentName: string;
  provider: string;
  action: string;
  tokensOrUnits: string;
  costUsd: number;
}

export interface Milestone {
  id: string;
  title: string;
  description: string;
  progress: number;
  target: number;
  unit: string;
  unlocked: boolean;
  xp: number;
}

export type Factory1ShopId = 'floral' | 'candles' | 'portraits';

export interface PipelineStep {
  step: string;
  name: string;
  description: string;
  currentItem: string;
  progress: number;
  status: 'done' | 'active' | 'waiting' | 'blocked';
}

export interface Factory1Shop {
  id: Factory1ShopId;
  name: string;
  shortName: string;
  revenue: number;
  orders: number;
  confidence: number;
  status: 'active' | 'hold' | 'auditing';
  pipeline: PipelineStep[];
  designs: {
    id: string;
    label: string;
    subtitle: string;
    confidence: number;
    palette: [string, string, string];
    motif: 'floral' | 'candle' | 'portrait';
  }[];
}

export type Factory2TabId = 'thumbnails' | 'game_assets' | 'affiliate' | 'software' | 'music';

export interface Factory2Module {
  id: Factory2TabId;
  name: string;
  status: 'active' | 'hold';
  confidence: number;
  pipeline: PipelineStep[];
  intake?: {
    topic: string;
    photoNotes: string;
    titleText: string;
    style: string;
  };
  generatedPrompt?: string;
  variants?: Array<{
    id: string;
    label: string;
    score: number;
    c1: string;
    c2: string;
    c3: string;
  }>;
  spec?: {
    packName: string;
    gridSize: string;
    theme: string;
    palette: string;
    spriteCount: number;
  };
  sprites?: Array<{
    name: string;
    c: string;
    shape: string;
  }>;
  meta?: Record<string, string | boolean>;
}

export type ResearchTopicId = 'compete' | 'etsy' | 'software' | 'blogs' | 'ai_news';

export interface ResearchTopic {
  id: ResearchTopicId;
  label: string;
  objective: string;
  confidence: number;
  insightCount: number;
  handoffs: number;
  sources: string[];
  decisionRule: string;
  currentWork: string;
  findings: {
    id: string;
    title: string;
    impact: string;
    confidence: number;
    recommendedTarget: string;
  }[];
}

export interface StationState {
  mode: StationMode;
  simulation: boolean;
  online: boolean;
  morale: number;
  level: number;
  xp: number;
  xpToNext: number;
  dailyCostCapUsd: number;
  totalRevenue: number;
  etsyRevenue: number;
  fiverrRevenue: number;
  opsCount: number;
  rooms: Room[];
  agents: Agent[];
  workflows: Workflow[];
  tasks: Task[];
  missions: Mission[];
  messages: ChatMessage[];
  events: StationEvent[];
  objectives: DailyObjective[];
  products: Product[];
  orders: Order[];
  revenueHistory: RevenueEntry[];
  approvals: ApprovalItem[];
  apiCosts: ApiCostEntry[];
  milestones: Milestone[];
  factory1Shops: Factory1Shop[];
  factory2Modules?: Factory2Module[];
  researchTopics: ResearchTopic[];
}
