"use client";

import { Suspense } from "react";
import { TabBar } from "@/components/tab-bar";
import { GlassCard, StatusDot, Badge, Skeleton, EmptyState } from "@/components/glass-card";
import { useFetch } from "@/hooks/use-fetch";
import { useSearchParams } from "next/navigation";
import { CheckCircle, XCircle, Clock, AlertTriangle, ListChecks, Calendar } from "lucide-react";

interface Task {
  id: string; category: string; emoji: string; title: string;
  reasoning: string; nextAction: string; priority: string; effort: string; status: string;
}

const tabs = [
  { id: "operations", label: "Operations" },
  { id: "tasks", label: "Tasks" },
  { id: "calendar", label: "Calendar" },
];

function OpsContent() {
  const searchParams = useSearchParams();
  const tab = searchParams.get("tab") || "operations";

  return (
    <div>
      <h1 className="text-xl font-semibold text-white/90 mb-4">Operations</h1>
      <TabBar tabs={tabs} defaultTab="operations" />
      {tab === "operations" && <OperationsTab />}
      {tab === "tasks" && <TasksTab />}
      {tab === "calendar" && <CalendarTab />}
    </div>
  );
}

function OperationsTab() {
  const { data: sysData, loading } = useFetch<{ servers: { services: { name: string; status: string; port: number | null; uptime: string }[] }; branches: { repos: { name: string; branch: string; ahead: number; behind: number; dirty: boolean }[] } }>("/api/system-state", 15000);
  const { data: obsData } = useFetch<{ content: string }>("/api/observations");
  const { data: priData } = useFetch<{ content: string }>("/api/priorities");

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      <GlassCard>
        <h3 className="text-sm font-medium text-white/80 mb-3">Server Health</h3>
        {loading ? <Skeleton className="h-32 w-full" /> : (
          <div className="space-y-2">
            {(sysData?.servers?.services || []).map(s => (
              <div key={s.name} className="flex items-center justify-between text-xs p-2 rounded-lg bg-white/[0.02]">
                <div className="flex items-center gap-2">
                  <StatusDot status={s.status === "up" ? "up" : "down"} />
                  <span className="text-white/70">{s.name}</span>
                </div>
                <span className="text-white/30 text-[10px]">{s.uptime}</span>
              </div>
            ))}
          </div>
        )}
      </GlassCard>

      <GlassCard delay={0.05}>
        <h3 className="text-sm font-medium text-white/80 mb-3">Branch Status</h3>
        <div className="space-y-2">
          {(sysData?.branches?.repos || []).map(r => (
            <div key={r.name} className="flex items-center justify-between text-xs p-2 rounded-lg bg-white/[0.02]">
              <div className="flex items-center gap-2">
                <StatusDot status={r.dirty ? "warning" : "up"} />
                <span className="text-white/70">{r.name}</span>
                <Badge variant="outline">{r.branch}</Badge>
              </div>
              <div className="flex items-center gap-2 text-[10px] text-white/30">
                {r.ahead > 0 && <span>↑{r.ahead}</span>}
                {r.behind > 0 && <span>↓{r.behind}</span>}
                {r.dirty && <Badge variant="warning">dirty</Badge>}
              </div>
            </div>
          ))}
        </div>
      </GlassCard>

      <GlassCard delay={0.1}>
        <h3 className="text-sm font-medium text-white/80 mb-3">Observations</h3>
        <div className="text-xs text-white/50 whitespace-pre-wrap max-h-48 overflow-y-auto">
          {obsData?.content || "No observations yet."}
        </div>
      </GlassCard>

      <GlassCard delay={0.15}>
        <h3 className="text-sm font-medium text-white/80 mb-3">Priorities</h3>
        <div className="text-xs text-white/50 whitespace-pre-wrap max-h-48 overflow-y-auto">
          {priData?.content || "No priorities set."}
        </div>
      </GlassCard>
    </div>
  );
}

function TasksTab() {
  const { data, loading, refetch } = useFetch<{ tasks: Task[] }>("/api/suggested-tasks");
  const tasks = data?.tasks || [];

  const handleAction = async (taskId: string, action: string) => {
    await fetch("/api/suggested-tasks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ taskId, action }),
    });
    refetch();
  };

  const categories = [...new Set(tasks.map(t => t.category))];

  return (
    <div>
      {loading ? <Skeleton className="h-48 w-full" /> : tasks.length === 0 ? (
        <EmptyState icon={<ListChecks className="w-8 h-8" />} title="No tasks" description="All caught up!" />
      ) : (
        <div className="space-y-6">
          {categories.map(cat => (
            <div key={cat}>
              <h3 className="text-sm font-medium text-white/60 mb-3">
                {tasks.find(t => t.category === cat)?.emoji} {cat}
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {tasks.filter(t => t.category === cat).map(task => (
                  <GlassCard key={task.id} className="!p-4">
                    <div className="flex items-start justify-between mb-2">
                      <h4 className="text-xs font-medium text-white/80">{task.title}</h4>
                      <div className="flex gap-1">
                        <Badge variant={task.priority === "high" ? "destructive" : task.priority === "medium" ? "warning" : "outline"}>
                          {task.priority}
                        </Badge>
                        <Badge variant="outline">{task.effort}</Badge>
                      </div>
                    </div>
                    <p className="text-[10px] text-white/40 mb-2">{task.reasoning}</p>
                    <p className="text-[10px] text-white/50 mb-3">→ {task.nextAction}</p>
                    {task.status === "pending" ? (
                      <div className="flex gap-2">
                        <button onClick={() => handleAction(task.id, "approve")} className="flex items-center gap-1 px-2 py-1 rounded-lg bg-green-500/10 text-green-400 text-[10px] hover:bg-green-500/20 transition-colors">
                          <CheckCircle className="w-3 h-3" /> Approve
                        </button>
                        <button onClick={() => handleAction(task.id, "reject")} className="flex items-center gap-1 px-2 py-1 rounded-lg bg-red-500/10 text-red-400 text-[10px] hover:bg-red-500/20 transition-colors">
                          <XCircle className="w-3 h-3" /> Reject
                        </button>
                      </div>
                    ) : (
                      <Badge variant={task.status === "approved" ? "success" : task.status === "in-progress" ? "default" : "outline"}>
                        {task.status}
                      </Badge>
                    )}
                  </GlassCard>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function CalendarTab() {
  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const hours = Array.from({ length: 12 }, (_, i) => i + 8);

  return (
    <GlassCard>
      <h3 className="text-sm font-medium text-white/80 mb-3">Weekly Calendar</h3>
      <div className="overflow-x-auto">
        <div className="grid grid-cols-8 gap-px min-w-[600px]">
          <div className="text-[10px] text-white/30 p-2" />
          {days.map(d => (
            <div key={d} className="text-[10px] text-white/50 p-2 text-center font-medium">{d}</div>
          ))}
          {hours.map(h => (
            <div key={h} className="contents">
              <div className="text-[9px] text-white/25 p-2 text-right font-mono">{h}:00</div>
              {days.map(d => (
                <div key={`${h}-${d}`} className="border border-white/[0.03] p-1 min-h-[40px] rounded hover:bg-white/[0.02] transition-colors" />
              ))}
            </div>
          ))}
        </div>
      </div>
      <p className="text-[10px] text-white/25 mt-3 text-center">Connect Convex for live calendar events</p>
    </GlassCard>
  );
}

export default function OpsPage() {
  return <Suspense fallback={<Skeleton className="h-96 w-full" />}><OpsContent /></Suspense>;
}
