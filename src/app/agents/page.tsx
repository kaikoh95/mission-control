"use client";

import { Suspense, useState } from "react";
import { TabBar } from "@/components/tab-bar";
import { GlassCard, Badge, Skeleton, EmptyState, StatusDot } from "@/components/glass-card";
import { useFetch } from "@/hooks/use-fetch";
import { useSearchParams } from "next/navigation";
import { Bot, Cpu, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface Agent {
  id: string; name: string; role: string; model: string; level: string;
  status: string; emoji: string; capabilities: string[]; subAgents: string[];
  soul?: string; rules?: string;
}

const tabs = [
  { id: "agents", label: "Agents" },
  { id: "models", label: "Models" },
];

const models = [
  { name: "Claude Opus 4.6", alias: "opus", routing: "Complex tasks, architecture, dashboards", cost: "$$$", failover: "opus45" },
  { name: "Claude Opus 4.5", alias: "opus45", routing: "Legacy fallback", cost: "$$$", failover: "sonnet" },
  { name: "Claude Sonnet 4.5", alias: "sonnet", routing: "Default: daily ops, chat, cron", cost: "$", failover: "—" },
];

function AgentsContent() {
  const searchParams = useSearchParams();
  const tab = searchParams.get("tab") || "agents";

  return (
    <div>
      <h1 className="text-xl font-semibold text-white/90 mb-4">Agents</h1>
      <TabBar tabs={tabs} defaultTab="agents" />
      {tab === "agents" && <AgentsTab />}
      {tab === "models" && <ModelsTab />}
    </div>
  );
}

function AgentsTab() {
  const { data, loading } = useFetch<{ agents: Agent[] }>("/api/agents");
  const [selected, setSelected] = useState<string | null>(null);
  const [detail, setDetail] = useState<Agent | null>(null);
  const agents = data?.agents || [];

  const loadDetail = async (id: string) => {
    setSelected(id);
    const res = await fetch(`/api/agents/${id}`);
    const d = await res.json();
    setDetail(d);
  };

  return (
    <div className="flex gap-4">
      <div className="flex-1">
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[1,2].map(i => <Skeleton key={i} className="h-40 w-full" />)}
          </div>
        ) : agents.length === 0 ? (
          <EmptyState icon={<Bot className="w-8 h-8" />} title="No agents" description="Register agents in agents/registry.json" />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {agents.map((a, i) => (
              <GlassCard key={a.id} delay={i * 0.05} hover onClick={() => loadDetail(a.id)}>
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <span className="text-2xl">{a.emoji}</span>
                    <div>
                      <h3 className="text-sm font-medium text-white/80">{a.name}</h3>
                      <p className="text-[10px] text-white/40">{a.role}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <StatusDot status={a.status === "active" ? "up" : "down"} />
                    <Badge>{a.level}</Badge>
                  </div>
                </div>
                <p className="text-[10px] text-white/30 mb-2">{a.model}</p>
                <div className="flex flex-wrap gap-1">
                  {a.capabilities?.slice(0, 4).map(c => (
                    <Badge key={c} variant="outline">{c}</Badge>
                  ))}
                  {(a.capabilities?.length || 0) > 4 && (
                    <Badge variant="outline">+{a.capabilities.length - 4}</Badge>
                  )}
                </div>
              </GlassCard>
            ))}
          </div>
        )}
      </div>

      <AnimatePresence>
        {selected && detail && (
          <motion.div
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 40 }}
            className="w-80 shrink-0 hidden lg:block"
          >
            <GlassCard className="sticky top-16">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-medium text-white/80">{detail.name}</h3>
                <button onClick={() => { setSelected(null); setDetail(null); }} className="text-white/30 hover:text-white/60">
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <h4 className="text-[10px] text-white/40 mb-1 uppercase tracking-wider">Capabilities</h4>
                  <div className="flex flex-wrap gap-1">
                    {detail.capabilities?.map(c => <Badge key={c} variant="outline">{c}</Badge>)}
                  </div>
                </div>

                <div>
                  <h4 className="text-[10px] text-white/40 mb-1 uppercase tracking-wider">Sub-Agents</h4>
                  <div className="space-y-1">
                    {detail.subAgents?.map(s => (
                      <p key={s} className="text-xs text-white/50">• {s}</p>
                    ))}
                  </div>
                </div>

                {detail.soul && (
                  <div>
                    <h4 className="text-[10px] text-white/40 mb-1 uppercase tracking-wider">Soul</h4>
                    <div className="text-[10px] text-white/40 max-h-40 overflow-y-auto whitespace-pre-wrap bg-white/[0.02] rounded-lg p-2">
                      {detail.soul.slice(0, 800)}
                      {detail.soul.length > 800 && "..."}
                    </div>
                  </div>
                )}

                {detail.rules && (
                  <div>
                    <h4 className="text-[10px] text-white/40 mb-1 uppercase tracking-wider">Rules (DNA)</h4>
                    <div className="text-[10px] text-white/40 max-h-40 overflow-y-auto whitespace-pre-wrap bg-white/[0.02] rounded-lg p-2">
                      {detail.rules.slice(0, 800)}
                      {detail.rules.length > 800 && "..."}
                    </div>
                  </div>
                )}
              </div>
            </GlassCard>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function ModelsTab() {
  return (
    <GlassCard>
      <h3 className="text-sm font-medium text-white/80 mb-4">Model Inventory</h3>
      <div className="overflow-x-auto">
        <table className="w-full text-xs">
          <thead>
            <tr className="text-white/30 text-[10px] uppercase tracking-wider border-b border-white/[0.06]">
              <th className="text-left p-2">Model</th>
              <th className="text-left p-2">Alias</th>
              <th className="text-left p-2">Routing</th>
              <th className="text-left p-2">Cost</th>
              <th className="text-left p-2">Failover</th>
            </tr>
          </thead>
          <tbody>
            {models.map((m, i) => (
              <tr key={m.alias} className="border-b border-white/[0.03] hover:bg-white/[0.02]">
                <td className="p-2 text-white/70 flex items-center gap-2">
                  <Cpu className="w-3 h-3 text-blue-400" />
                  {m.name}
                </td>
                <td className="p-2"><Badge variant="outline">{m.alias}</Badge></td>
                <td className="p-2 text-white/50 max-w-[200px]">{m.routing}</td>
                <td className="p-2 text-white/40">{m.cost}</td>
                <td className="p-2 text-white/40">{m.failover}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </GlassCard>
  );
}

export default function AgentsPage() {
  return <Suspense fallback={<Skeleton className="h-96 w-full" />}><AgentsContent /></Suspense>;
}
