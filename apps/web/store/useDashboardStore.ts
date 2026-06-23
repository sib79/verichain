import { create } from "zustand";

export type RiskLevel = "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";

export interface BlockNode {
  id: string;
  hash: string;
  timestamp: string;
  mspId: string;
  position?: [number, number, number];
}

export interface VerificationEvent {
  id: string;
  riskScore: number;
  verdict: "VERIFIED" | "TAMPERED" | "REVOKED";
  timestamp: string;
}

export interface AiOperation {
  agentName: "VerificationAgent" | "FraudDetectionAgent" | "AuditAgent" | "ReportingAgent" | "NLQAgent";
  task: string;
  status: "PROCESSING" | "COMPLETED" | "FAILED";
}

interface DashboardState {
  blocks: BlockNode[];
  activeAlerts: VerificationEvent[];
  activeAgentTask: AiOperation | null;
  fabricPeerStatus: "CONNECTED" | "DISCONNECTED";
  
  // Actions
  addBlock: (block: BlockNode) => void;
  pushAlert: (alert: VerificationEvent) => void;
  setAgentTask: (task: AiOperation | null) => void;
  setPeerStatus: (status: "CONNECTED" | "DISCONNECTED") => void;
}

// Generate spiral 3D coordinates for nodes to render in 3D Blockchain Explorer
const generatePosition = (index: number): [number, number, number] => {
  const radius = 2.0;
  const theta = index * 1.5;
  const y = (index - 1) * 1.0;
  return [Math.cos(theta) * radius, y, Math.sin(theta) * radius];
};

const INITIAL_BLOCKS: BlockNode[] = [
  {
    id: "10472",
    hash: "sha256:3a7bd3e2360a4f526c8b9079b949f7852073b225df3901890ebdbbe952332",
    timestamp: "2026-06-20T22:00:00Z",
    mspId: "MITMSP",
    position: generatePosition(2)
  },
  {
    id: "10471",
    hash: "sha256:6e6836b378495e4148afc8b9079b949f7852073b225df3901890ebdbbe952332",
    timestamp: "2026-06-20T21:45:00Z",
    mspId: "StanfordMSP",
    position: generatePosition(1)
  },
  {
    id: "10470",
    hash: "sha256:1228f62c4f1383372bcdd034456a4efe18463e87a41ab5c2df6d63cf19f7d2cb",
    timestamp: "2026-06-20T21:30:00Z",
    mspId: "MITMSP",
    position: generatePosition(0)
  }
];

const INITIAL_ALERTS: VerificationEvent[] = [
  {
    id: "vc:cred:tampered-002",
    riskScore: 0.75,
    verdict: "TAMPERED",
    timestamp: "2026-06-20T22:05:00Z"
  },
  {
    id: "vc:cred:revoked-003",
    riskScore: 1.0,
    verdict: "REVOKED",
    timestamp: "2026-06-20T21:50:00Z"
  }
];

export const useDashboardStore = create<DashboardState>((set) => ({
  blocks: INITIAL_BLOCKS,
  activeAlerts: INITIAL_ALERTS,
  activeAgentTask: null,
  fabricPeerStatus: "CONNECTED",

  addBlock: (block) =>
    set((state) => {
      const position = generatePosition(state.blocks.length);
      const newBlock = { ...block, position };
      return {
        blocks: [newBlock, ...state.blocks].slice(0, 100)
      };
    }),
  pushAlert: (alert) =>
    set((state) => ({
      activeAlerts: [alert, ...state.activeAlerts].slice(0, 50)
    })),
  setAgentTask: (task) => set({ activeAgentTask: task }),
  setPeerStatus: (status) => set({ fabricPeerStatus: status })
}));
