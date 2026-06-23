# Frontend Architecture Specification: VeriChain AI Futuristic Dashboard

**Stack:** Next.js (App Router), TypeScript, Tailwind CSS, React Three Fiber (R3F), Drei, Framer Motion, Zustand

---

## 1. UI/UX Design System & Cyber-Aesthetics

The UI/UX design language represents an **enterprise-grade, high-trust cybersecurity console**. It is designed to look like a futuristic tactical interface while remaining clean, readable, and responsive for government and university administrators.

```
┌────────────────────────────────────────────────────────┐
│                        TOP BAR                         │
│ [Telemetry State: ONLINE]               [User: Admin]  │
├───────────────┬────────────────────────────────────────┤
│               │                                        │
│  NAV BAR      │           MAIN CONTENT AREA            │
│               │                                        │
│  - Explorer   │       ┌───────────────────────────┐    │
│  - Verify     │       │     3D TRUST GRAPH        │    │
│  - AI Ops     │       │     (React Three Fiber)   │    │
│  - Wallet     │       └───────────────────────────┘    │
│               │                                        │
└───────────────┴────────────────────────────────────────┘
```

### Color Palette (Cybersecurity Neon Matrix)
The color design avoids flat black/white, opting instead for deep, dark hues combined with neon accents for visualization layers:
*   **Deep Background (`bg-space`):** `hsl(224, 71%, 4%)` (Deep Space Blue/Dark Navy)
*   **Surface / Panel (`bg-panel`):** `hsla(222, 47%, 11%, 0.45)` (Semi-transparent navy)
*   **Neon Cyber Green (`accent-emerald`):** `hsl(160, 100%, 50%)` (Active on-chain, verified state)
*   **Neon Depth Indigo (`accent-indigo`):** `hsl(263, 90%, 51%)` (Flow connections, regular nodes)
*   **Alert Threat Red (`accent-crimson`):** `hsl(342, 100%, 50%)` (High risk, tampered, revoked states)
*   **Console Amber (`accent-amber`):** `hsl(45, 100%, 50%)` (Middle risk, warnings, pending state)

### Tailwind Configuration Extension
```typescript
// tailwind.config.ts
import type { Config } from "tailwindcss";

const config: Config = {
  theme: {
    extend: {
      colors: {
        cyber: {
          bg: "hsl(224, 71%, 4%)",
          panel: "hsla(222, 47%, 11%, 0.45)",
          border: "hsla(217, 32%, 18%, 0.5)",
          emerald: "hsl(160, 100%, 50%)",
          indigo: "hsl(263, 90%, 51%)",
          crimson: "hsl(342, 100%, 50%)",
          amber: "hsl(45, 100%, 50%)",
        }
      },
      backdropBlur: {
        cyber: "16px",
      },
      boxShadow: {
        neon: "0 0 15px hsla(263, 90%, 51%, 0.35)",
        emerald: "0 0 15px hsla(160, 100%, 50%, 0.35)",
        crimson: "0 0 15px hsla(342, 100%, 50%, 0.35)",
      }
    }
  }
};
export default config;
```

### Glassmorphism System Utility Classes
To ensure design consistency, we define global glassmorphism utility classes in `app/globals.css`:
```css
@layer utilities {
  .cyber-panel {
    @apply bg-cyber-panel backdrop-blur-cyber border border-cyber-border rounded-xl shadow-neon transition-all duration-300;
  }
  .cyber-glow-border-emerald {
    @apply border border-cyber-emerald/50 shadow-emerald;
  }
  .cyber-glow-border-crimson {
    @apply border border-cyber-crimson/50 shadow-crimson;
  }
  .cyber-console-text {
    font-family: 'Share Tech Mono', monospace;
  }
}
```

---

## 2. Next.js App Page Hierarchy

VeriChain AI utilizes the **Next.js App Router** structure. Publicly accessible verification pages are server-side rendered (SSR) for SEO and instant loading without JavaScript overhead, while dashboard portals use client-side interactive rendering behind authentication gates.

```
app/
├── (auth)/
│   ├── login/
│   │   └── page.tsx                  # Dual Auth: SSO & MFA Panel
│   └── layout.tsx
├── (dashboard)/
│   ├── layout.tsx                    # Shared Sidebar + WS Provider
│   ├── explorer/
│   │   └── page.tsx                  # 3D Blockchain Explorer
│   ├── verify/
│   │   └── page.tsx                  # Degree Verification Center
│   ├── ai-ops/
│   │   └── page.tsx                  # AI Operations Center
│   ├── fraud-intel/
│   │   └── page.tsx                  # Fraud Intelligence Dashboard
│   ├── university/
│   │   └── page.tsx                  # University Management Portal
│   ├── employer/
│   │   └── page.tsx                  # Employer Verification Portal
│   └── page.tsx                      # Dashboard Aggregator Hub
├── verify/
│   └── [credentialId]/
│       └── page.tsx                  # Public SEO-Optimized Verification (SSR)
├── wallet/
│   └── page.tsx                      # Student Credential Wallet Portal
├── layout.tsx                        # Global state / Theme providers
└── page.tsx                          # Landing / Gateway Entrance
```

---

## 3. Core Component Architecture

The frontend divides the dashboard into independent, high-performance UI modules.

### Dashboard Shell (`components/layout/DashboardShell.tsx`)
A unified layout containing:
*   **NavSidebar:** Futuristic, collapsible command bar implementing Framer Motion micro-animations.
*   **TerminalHeader:** Real-time console metadata, including Fabric peer latency, active Redis streams throughput, current epoch timestamp, and active user MSP ID.
*   **TelemetryOverlay:** Shows system health, GPU memory allocation (for running local AI screening models), and transaction throughput metrics.

---

### Dashboard 1: 3D Blockchain Explorer (`app/(dashboard)/explorer/page.tsx`)
Renders the complete on-chain trust graph:
*   **TrustGraph Canvas:** A 3D space visualizing block progression. Nodes represent credential commitments; edges represent university MSP links.
*   **BlockDetailSlider:** A slide-out panel showing the block's cryptographic commitment, transaction IDs, block timestamp, and endorsement MSP signatures.

```
           [Node: StanfordMSP]
                  │
                  ├── (Edge: Issued) ──> [Node: Credential vc:cred:002]
                  │
           [Node: MITMSP]
```

---

### Dashboard 2: Real-Time Transaction Visualization (`components/explorer/TransactionViz.tsx`)
Displays event feeds streaming from the blockchain.
*   **FlowGrid:** An animated list of transactions (issuance, revocation, verification) using Framer Motion `<AnimatePresence>` for smooth entry and exit transitions.
*   **LatencyChart:** A small WebGL line chart tracking Fabric block confirmation latencies (target: < 1.0s).

---

### Dashboard 3: Degree Verification Center (`app/(dashboard)/verify/page.tsx`)
The gateway for verifying credentials.
*   **DropzoneForensics:** An interactive file ingestion field. When a PDF is dragged in, it starts visual canvas scans (simulating layout checking) and triggers off-chain hash validations.
*   **VerdictPanel:** Reveals the verification outcome (VERIFIED, TAMPERED, REVOKED). In case of anomalies, it transitions into a split-screen displaying the tampered fields alongside the on-chain ledger reference.

---

### Dashboard 4: AI Operations Center (`app/(dashboard)/ai-ops/page.tsx`)
Visualizes LangGraph multi-agent orchestration.
*   **AgentFleetGrid:** Displays status cards for all 5 specialists (Verification, Fraud, Audit, Reporting, NLQ). Each card features a rotating ring indicating active computation.
*   **AgentTraceConsole:** A real-time log showing the LLM reasoning chain, tool execution logs, and Pydantic validation checks.

---

### Dashboard 5: Fraud Intelligence Dashboard (`app/(dashboard)/fraud-intel/page.tsx`)
A dashboard for administrators.
*   **RiskHeatMap:** An interactive map highlighting geographical verification locations and suspicious activity sources.
*   **ThreatSignalTable:** Lists active warnings, categorizing their risk level (LOW, MEDIUM, HIGH) and linking directly to the corresponding Fraud Investigation Report.

---

### Dashboard 6: University Management Portal (`app/(dashboard)/university/page.tsx`)
The primary interface for university registrars.
*   **HardenedIssuanceForm:** A multi-step form built with Zod schema validation. Includes HSM-signing pipeline controls and fields for inputting student references, degree structures, and GPA scales.
*   **BulkIssuanceGrid:** Displays batch operations, real-time sync states, and verification indicators.

---

### Dashboard 7: Employer Verification Portal (`app/(dashboard)/employer/page.tsx`)
An workspace tailored for verification agencies and HR departments.
*   **VerifiedHistoryTable:** Tracks all verification searches, including transaction logs, verified student details (redacted based on RBAC), and verification audit keys.
*   **ATSIntegrationWidget:** Exposes API tokens, client secrets, and setup configurations for integrating with applicant tracking systems.

---

### Dashboard 8: Student Credential Wallet (`app/wallet/page.tsx`)
A secure interface for students to manage their qualifications.
*   **CredentialCard3D:** A 3D card model rendered in React Three Fiber. Hovering over it tilts the card using physics-based spring models.
*   **SelectiveDisclosureScope:** A menu allowing students to choose which parameters to disclose (e.g. sharing only the degree type and status while keeping the GPA hidden) and generate a signed QR code.

---

## 4. State Management Strategy (Zustand & WebSockets)

The dashboard requires low-latency updates for streaming blockchain events. We use **Zustand** due to its minimal boilerplate and performant state updates without unnecessary re-renders.

```
                     ┌──────────────────────────┐
                     │   WebSocket Connection   │
                     └──────────────────────────┘
                                  │
                       (JSON Event Payloads)
                                  │
                                  ▼
┌──────────────────────────────────────────────────────────────┐
│                  Zustand Global State Store                  │
│  - Blocks Store          - Agents Store       - Auth Store   │
└──────────────────────────────────────────────────────────────┘
         │                         │
         ▼                         ▼
┌─────────────────┐       ┌─────────────────┐
│ R3F Canvas      │       │ Next.js DOM UI  │
│ (3D Explorer)   │       │ (Dashboards)    │
└─────────────────┘       └─────────────────┘
```

### Store Implementation: `store/useDashboardStore.ts`
```typescript
import { create } from "zustand";
import { BlockNode, VerificationEvent, AiOperation } from "../types/dashboard";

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

export const useDashboardStore = create<DashboardState>((set) => ({
  blocks: [],
  activeAlerts: [],
  activeAgentTask: null,
  fabricPeerStatus: "DISCONNECTED",

  addBlock: (block) =>
    set((state) => ({
      blocks: [block, ...state.blocks].slice(0, 100), // Cap at 100 blocks in cache
    })),
  pushAlert: (alert) =>
    set((state) => ({
      activeAlerts: [alert, ...state.activeAlerts].slice(0, 50),
    })),
  setAgentTask: (task) => set({ activeAgentTask: task }),
  setPeerStatus: (status) => set({ fabricPeerStatus: status }),
}));
```

### Real-Time WebSocket Listener
```typescript
// components/providers/WebSocketProvider.tsx
"use client";

import { useEffect } from "react";
import { useDashboardStore } from "../../store/useDashboardStore";

export const WebSocketProvider = ({ children }: { children: React.ReactNode }) => {
  const { addBlock, pushAlert, setAgentTask, setPeerStatus } = useDashboardStore();

  useEffect(() => {
    const ws = new WebSocket(process.env.NEXT_PUBLIC_WS_ENDPOINT || "ws://localhost:8080");

    ws.onopen = () => setPeerStatus("CONNECTED");
    ws.onclose = () => setPeerStatus("DISCONNECTED");
    
    ws.onmessage = (event) => {
      const msg = JSON.parse(event.data);
      switch (msg.type) {
        case "DegreeIssued":
          addBlock({
            id: msg.blockNumber.toString(),
            hash: msg.credentialHash,
            timestamp: msg.timestamp,
            mspId: msg.issuerMspId,
          });
          break;
        case "AIRiskFlagged":
          pushAlert({
            id: msg.credentialId,
            riskScore: msg.score,
            verdict: msg.riskLevel,
            timestamp: msg.timestamp,
          });
          break;
        case "AgentStarted":
          setAgentTask({
            agentName: msg.agent,
            task: msg.task,
            status: "PROCESSING",
          });
          break;
        case "AgentCompleted":
          setAgentTask(null);
          break;
      }
    };

    return () => ws.close();
  }, [addBlock, pushAlert, setAgentTask, setPeerStatus]);

  return <>{children}</>;
};
```

---

## 5. 3D Animation & Rendering Engine (React Three Fiber)

The 3D explorer displays a network of university nodes and credential blocks, using shaders and interactivity to handle complex data states.

```
       [ Hover Mouse ]
              │
              ▼
   (Raycaster hit detected)
              │
              ▼
  [ Node Scale transition: 1.0 -> 1.5 ]
  [ Shader updates neon glow frequency ]
```

### WebGL Animation Framework
1.  **Raycaster Interactivity:** Enables user interactions with 3D nodes (hovering scale transitions, clicks opening transaction sliders).
2.  **Physics-Based Spring Transitions:** Uses `@react-three/fiber` and `@react-three/drei` along with spring animations (`@react-spring/three`) to create smooth movements when nodes are added.
3.  **Custom Link Shaders:** Node connections are rendered using custom shaders, animating a dotted pulse to visualize event streams.

### WebGL Performance Optimization Rules
*   **InstancedMesh:** Large batches of connection indicators are drawn using instanced rendering to keep draw calls low.
*   **BufferGeometry Recycling:** Mesh geometry components are declared once and shared across nodes to minimize WebGL allocations.
*   **LOD (Level of Detail):** Simplifies 3D structures at greater zoom distances to save vertex shader cycles.

---

## 6. TypeScript Interface Schemas

```typescript
// types/dashboard.ts

export type RiskLevel = "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";

export interface BlockNode {
  id: string;
  hash: string;
  timestamp: string;
  mspId: string;
}

export interface TransactionLink {
  sourceId: string;
  targetId: string;
  txType: "ISSUANCE" | "VERIFICATION" | "REVOCATION";
  active: boolean;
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
```

---

## 7. React Three Fiber Interactive Node Code Template

Below is the production-ready React Three Fiber component for an interactive 3D blockchain node, including hover effects, click events, and physics spring animations.

```tsx
// components/three/InteractiveNode.tsx
"use client";

import { useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import { useSpring, a } from "@react-spring/three";
import * as THREE from "three";

interface InteractiveNodeProps {
  position: [number, number, number];
  id: string;
  label: string;
  status: "ACTIVE" | "TAMPERED" | "REVOKED";
  onClick: (id: string) => void;
}

export const InteractiveNode = ({ position, id, label, status, onClick }: InteractiveNodeProps) => {
  const meshRef = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);

  // Set colors based on status
  const getColor = () => {
    switch (status) {
      case "ACTIVE":
        return "#00ffcc"; // Neon Cyber Green
      case "TAMPERED":
        return "#ff0055"; // Crimson Red
      case "REVOKED":
        return "#ffaa00"; // Console Amber
      default:
        return "#4f46e5"; // Indigo
    }
  };

  // spring-based physics transition on hover
  const { scale, emissiveIntensity } = useSpring({
    scale: hovered ? [1.4, 1.4, 1.4] : [1.0, 1.0, 1.0],
    emissiveIntensity: hovered ? 1.8 : 0.6,
    config: { mass: 1, tension: 170, friction: 26 },
  });

  // Slow constant rotation
  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.y += 0.01;
      meshRef.current.rotation.x += 0.005;
    }
  });

  return (
    <a.mesh
      ref={meshRef}
      position={position}
      scale={scale as any}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
        document.body.style.cursor = "pointer";
      }}
      onPointerOut={() => {
        setHovered(false);
        document.body.style.cursor = "default";
      }}
      onClick={(e) => {
        e.stopPropagation();
        onClick(id);
      }}
    >
      {/* 3D Polyhedron representing blockchain node */}
      <octahedronGeometry args={[0.5, 0]} />
      <a.meshStandardMaterial
        color={getColor()}
        roughness={0.1}
        metalness={0.9}
        emissive={getColor()}
        emissiveIntensity={emissiveIntensity}
      />
      
      {/* Interactive label floating above node */}
      {hovered && (
        <Html distanceFactor={8} position={[0, 0.8, 0]}>
          <div className="bg-cyber-panel backdrop-blur-cyber border border-cyber-border text-white px-3 py-1.5 rounded-lg text-xs cyber-console-text shadow-neon pointer-events-none whitespace-nowrap">
            <span className="text-cyber-emerald font-bold">{label}</span>
            <div className="text-[10px] text-gray-400">ID: {id.substring(0, 12)}...</div>
          </div>
        </Html>
      )}
    </a.mesh>
  );
};
```
