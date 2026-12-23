import { useEffect, useState } from 'react';
import { INITIAL_STATION_STATE } from './services/mockData';
import { connectStationWebSocket, stationApi } from './services/api';
import type { BottomTabId, CenterView, RoomId, StationState } from './types/station';
import { TopBar } from './components/TopBar';
import { LeftRoster } from './components/LeftRoster';
import { RightPanels } from './components/RightPanels';
import { BottomTabs } from './components/BottomTabs';
import { StationMap } from './components/StationMap';
import { AgentProfileView } from './components/screens/AgentProfileView';
import { Factory1View } from './components/screens/Factory1View';
import { Factory2View } from './components/screens/Factory2View';
import { ResearchLabView } from './components/screens/ResearchLabView';
import { GenericRoomView } from './components/screens/GenericRoomView';
import { BottomTabViews } from './components/screens/BottomTabViews';

export function App() {
  const [state, setState] = useState<StationState>(INITIAL_STATION_STATE);
  const [centerView, setCenterView] = useState<CenterView>({ type: 'map' });
  const [backendConnected, setBackendConnected] = useState(false);

  // Connect to FastAPI + SQLite + WebSocket hub
  useEffect(() => {
    stationApi
      .getState()
      .then((snap) => {
        setState(snap);
        setBackendConnected(true);
      })
      .catch(() => {
        setBackendConnected(false);
      });

    const disconnect = connectStationWebSocket(
      (snap) => {
        setState(snap);
        setBackendConnected(true);
      },
      (connected) => {
        setBackendConnected(connected);
      }
    );

    return disconnect;
  }, []);

  const handleToggleMode = () => {
    stationApi.toggleMode().then(setState).catch(() => {
      setState((prev) => ({
        ...prev,
        mode: prev.mode === 'MANUAL' ? 'AUTOPILOT' : 'MANUAL',
      }));
    });
  };

  const handleSendMessage = (text: string) => {
    stationApi.sendChat(text).then(setState).catch(() => {
      // Fallback visual feedback if backend is temporarily unreachable
      setState((prev) => ({
        ...prev,
        messages: [
          ...prev.messages,
          {
            id: `msg-local-${Date.now()}`,
            sender: 'COMMANDER (YOU)',
            text,
            timestamp: new Date().toTimeString().slice(0, 5),
            isUser: true,
          },
        ],
      }));
    });
  };

  const handleApprove = (approvalId: string, approve: boolean) => {
    stationApi.decideApproval(approvalId, approve).then(setState).catch(() => {});
  };

  const handleAddFiverrOrder = (item: string, amount: number) => {
    stationApi.logFiverrOrder(item, amount).then(setState).catch(() => {});
  };

  const handleFactory1Action = (shopId: string, action: string) => {
    stationApi.factory1Action(shopId, action).then(setState).catch(() => {});
  };

  const handleFactory1Advance = (shopId: string) => {
    stationApi.factory1Advance(shopId).then(setState).catch(() => {});
  };

  const handleFactory2Action = (modId: string, action: string) => {
    stationApi.factory2Action(modId, action).then(setState).catch(() => {});
  };

  const handleFactory2Advance = (modId: string) => {
    stationApi.factory2Advance(modId).then(setState).catch(() => {});
  };

  const handleSaveThumbnailIntake = (payload: {
    topic: string;
    photoNotes: string;
    titleText: string;
    style: string;
  }) => {
    stationApi.factory2ThumbnailIntake(payload).then(setState).catch(() => {});
  };

  const handleSaveGameAssetsSpec = (payload: {
    packName: string;
    gridSize: string;
    theme: string;
    palette: string;
    spriteCount: number;
  }) => {
    stationApi.factory2GameAssetsSpec(payload).then(setState).catch(() => {});
  };

  const handleSaveModuleMeta = (
    modId: 'affiliate' | 'software' | 'music',
    meta: Record<string, string | boolean>
  ) => {
    stationApi.factory2UpdateMeta(modId, meta).then(setState).catch(() => {});
  };

  const handleFactoryAction = (factoryId: RoomId, action: string, scope: string) => {
    stationApi.factoryAction(factoryId, action, scope).then(setState).catch(() => {});
  };

  const handleResearchDirective = (topicLabel: string, directive: string) => {
    stationApi.researchDirective(topicLabel, directive).then(setState).catch(() => {});
  };

  const handleResearchHandoff = (topicLabel: string, targetFactory: string) => {
    stationApi.researchHandoff(topicLabel, targetFactory).then(setState).catch(() => {});
  };

  const handleRunCommanderSweep = () => {
    stationApi.runCommanderSweep().then(setState).catch(() => {});
  };

  const pendingApprovals = state.approvals.filter((a) => a.status === 'pending').length;
  const f1Room = state.rooms.find((r) => r.id === 'factory1') || state.rooms[0];
  const f2Room = state.rooms.find((r) => r.id === 'factory2') || state.rooms[0];

  const renderCenter = () => {
    if (centerView.type === 'map') {
      return (
        <div className="w-full h-full terminal-panel overflow-hidden relative">
          <StationMap
            rooms={state.rooms}
            agents={state.agents}
            onSelectRoom={(roomId) => setCenterView({ type: 'room', roomId })}
            onSelectAgent={(agentId) => setCenterView({ type: 'agent', agentId })}
          />
          <div className="pointer-events-none absolute top-3 right-3 text-[9.5px] uppercase tracking-widest px-2 py-1 border border-[#1ef28a]/40 bg-[#041311]/90">
            {backendConnected ? (
              <span className="text-[#1ef28a]">● SQLITE + WS LIVE</span>
            ) : (
              <span className="text-[#ff7a1a]">● LOCAL FALLBACK (START BACKEND)</span>
            )}
          </div>
        </div>
      );
    }

    if (centerView.type === 'agent') {
      return (
        <AgentProfileView
          agents={state.agents}
          rooms={state.rooms}
          selectedAgentId={centerView.agentId}
          onSelectAgent={(agentId) => setCenterView({ type: 'agent', agentId })}
          onSelectRoom={(roomId) => setCenterView({ type: 'room', roomId })}
          onGoMap={() => setCenterView({ type: 'map' })}
        />
      );
    }

    if (centerView.type === 'tab') {
      return (
        <BottomTabViews
          tab={centerView.tab}
          state={state}
          onGoMap={() => setCenterView({ type: 'map' })}
          onSelectRoom={(roomId) => setCenterView({ type: 'room', roomId })}
          onSelectAgent={(agentId) => setCenterView({ type: 'agent', agentId })}
          onApprove={handleApprove}
          onAddFiverrOrder={handleAddFiverrOrder}
        />
      );
    }

    if (centerView.roomId === 'factory1') {
      return (
        <Factory1View
          shops={state.factory1Shops}
          products={state.products}
          agents={state.agents}
          revenue={state.etsyRevenue}
          confidence={f1Room.confidence}
          liveWorkflows={f1Room.liveWorkflows}
          onGoMap={() => setCenterView({ type: 'map' })}
          onSelectAgent={(agentId) => setCenterView({ type: 'agent', agentId })}
          onAction={handleFactory1Action}
          onAdvance={handleFactory1Advance}
        />
      );
    }

    if (centerView.roomId === 'factory2') {
      return (
        <Factory2View
          modules={state.factory2Modules || []}
          agents={state.agents}
          revenue={state.fiverrRevenue}
          ordersToday={f2Room.ordersToday}
          confidence={f2Room.confidence}
          liveWorkflows={f2Room.liveWorkflows}
          onGoMap={() => setCenterView({ type: 'map' })}
          onAction={handleFactory2Action}
          onAdvance={handleFactory2Advance}
          onSaveThumbnailIntake={handleSaveThumbnailIntake}
          onSaveGameAssetsSpec={handleSaveGameAssetsSpec}
          onSaveModuleMeta={handleSaveModuleMeta}
        />
      );
    }

    if (centerView.roomId === 'research') {
      return (
        <ResearchLabView
          topics={state.researchTopics}
          onGoMap={() => setCenterView({ type: 'map' })}
          onDirective={handleResearchDirective}
          onHandoff={handleResearchHandoff}
          onAction={(action, label) => handleFactoryAction('research', action, label)}
        />
      );
    }

    const room = state.rooms.find((r) => r.id === centerView.roomId) || state.rooms[0];
    return (
      <GenericRoomView
        room={room}
        agents={state.agents}
        tasks={state.tasks}
        workflows={state.workflows}
        approvals={state.approvals}
        onGoMap={() => setCenterView({ type: 'map' })}
        onSelectAgent={(agentId) => setCenterView({ type: 'agent', agentId })}
        onApprove={handleApprove}
        onRunCommanderSweep={handleRunCommanderSweep}
      />
    );
  };

  return (
    <div className="relative w-screen h-screen bg-[#041311] text-[#7cf5d5] flex flex-col p-2 gap-2 overflow-hidden">
      <TopBar
        online={backendConnected ? state.online : true}
        simulation={state.simulation}
        totalRevenue={state.totalRevenue}
        etsyRevenue={state.etsyRevenue}
        fiverrRevenue={state.fiverrRevenue}
        opsCount={state.opsCount}
        mode={state.mode}
        morale={state.morale}
        level={state.level}
        xp={state.xp}
        xpToNext={state.xpToNext}
        pendingApprovals={pendingApprovals}
        onToggleMode={handleToggleMode}
        onGoMap={() => setCenterView({ type: 'map' })}
        onOpenApprovals={() => setCenterView({ type: 'tab', tab: 'feedback' })}
      />

      <main className="flex-1 min-h-0 flex gap-2 overflow-hidden">
        <LeftRoster
          agents={state.agents}
          rooms={state.rooms}
          selectedAgentId={centerView.type === 'agent' ? centerView.agentId : undefined}
          onSelectAgent={(agentId) => setCenterView({ type: 'agent', agentId })}
        />

        <div className="flex-1 min-w-0 h-full overflow-hidden">
          {renderCenter()}
        </div>

        <RightPanels
          events={state.events}
          missions={state.missions}
          objectives={state.objectives}
          messages={state.messages}
          agents={state.agents}
          onSendMessage={handleSendMessage}
        />
      </main>

      <BottomTabs
        centerView={centerView}
        pendingApprovals={pendingApprovals}
        onSelectTab={(tab: BottomTabId) => setCenterView({ type: 'tab', tab })}
        onGoMap={() => setCenterView({ type: 'map' })}
      />

      <div className="fixed inset-0 scanlines z-50 opacity-35" />
      <div className="fixed inset-0 vignette z-40 opacity-55" />
    </div>
  );
}

export default App;
