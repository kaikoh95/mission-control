"use client";

import { GlassCard, StatusDot, Badge, Skeleton, EmptyState } from "@/components/glass-card";
import { useFetch } from "@/hooks/use-fetch";
import {
  Activity,
  Bot,
  Clock,
  DollarSign,
  FileText,
  Server,
  Zap,
} from "lucide-react";

const REFRESH = 15000;

interface Service {
  name: string;
  status: string;
  port: number | null;
  lastCheck: string;
  uptime: string;
}

interface CronJob {
  name: string;
  schedule: string;
  lastRun: string;
  lastStatus: string;
  consecutiveErrors: number;
}

interface Agent {
  id: string;
  name: string;
  status: string;
  model: string;
  level: string;
  subAgents: string[];
}

export default function HomePage() {
  const { data: sysData, loading: sysLoading } = useFetch<{
    servers: { services: Service[] };
  }>("/api/system-state", REFRESH);

  const { data: cronData, loading: cronLoading } = useFetch<{
    jobs: CronJob[];
  }>("/api/cron-health", REFRESH);

  const { data: agentData, loading: agentLoading } = useFetch<{
    agents: Agent[];
  }>("/api/agents", REFRESH);

  const { data: revData, loading: revLoading } = useFetch<{
    currentMonth: { revenue: number; burn: number; net: number; currency: string };
  }>("/api/revenue", REFRESH);

  const { data: contentData, loading: contentLoading } = useFetch<{
    counts: { draft: number; review: number; approved: number; published: number };
  }>("/api/content-pipeline", REFRESH);

  const services = sysData?.servers?.services || [];
  const upCount = services.filter((s) => s.status === "up").length;
  const jobs = cronData?.jobs || [];
  const agents = agentData?.agents || [];
  const rev = revData?.currentMonth;
  const counts = contentData?.counts;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-semibold text-white/90">Mission Control</h1>
          <p className="text-xs text-white/40 mt-0.5">Agent command center</p>
        </div>
        <div className="flex items-center gap-2 glass-card-sm px-3 py-1.5">
          <span className="status-dot up live-pulse" />
          <span className="text-[10px] text-white/50 font-mono">AUTO 15S</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {/* System Health */}
        <GlassCard delay={0}>
          <div className="flex items-center gap-2 mb-4">
            <Server className="w-4 h-4 text-blue-400" />
            <h2 className="text-sm font-medium text-white/80">System Health</h2>
            <Badge variant={upCount === services.length ? "success" : "warning"}>
              {upCount}/{services.length}
            </Badge>
          </div>
          {sysLoading ? (
            <div className="space-y-2">{[1,2,3].map(i => <Skeleton key={i} className="h-6 w-full" />)}</div>
          ) : (
            <div className="space-y-2">
              {services.map((s) => (
                <div key={s.name} className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <StatusDot status={s.status === "up" ? "up" : "down"} />
                    <span className="text-white/70">{s.name}</span>
                  </div>
                  <span className="text-white/30 font-mono text-[10px]">
                    {s.port ? `:${s.port}` : "—"}
                  </span>
                </div>
              ))}
            </div>
          )}
        </GlassCard>

        {/* Agent Status */}
        <GlassCard delay={0.05}>
          <div className="flex items-center gap-2 mb-4">
            <Bot className="w-4 h-4 text-purple-400" />
            <h2 className="text-sm font-medium text-white/80">Agent Status</h2>
          </div>
          {agentLoading ? (
            <Skeleton className="h-20 w-full" />
          ) : agents.length === 0 ? (
            <EmptyState title="No agents registered" />
          ) : (
            <div className="space-y-3">
              {agents.map((a) => (
                <div key={a.id} className="space-y-1">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <StatusDot status={a.status === "active" ? "up" : "down"} />
                      <span className="text-xs text-white/70">{a.name}</span>
                    </div>
                    <Badge>{a.level}</Badge>
                  </div>
                  <p className="text-[10px] text-white/30 pl-5">
                    {a.model} · {a.subAgents?.length || 0} sub-agents
                  </p>
                </div>
              ))}
            </div>
          )}
        </GlassCard>

        {/* Cron Health */}
        <GlassCard delay={0.1}>
          <div className="flex items-center gap-2 mb-4">
            <Clock className="w-4 h-4 text-green-400" />
            <h2 className="text-sm font-medium text-white/80">Cron Health</h2>
            <Badge variant="success">{jobs.filter(j => j.lastStatus === "success").length}/{jobs.length}</Badge>
          </div>
          {cronLoading ? (
            <div className="space-y-2">{[1,2,3].map(i => <Skeleton key={i} className="h-5 w-full" />)}</div>
          ) : (
            <div className="space-y-1.5">
              {jobs.map((j) => (
                <div key={j.name} className="flex items-center justify-between text-[11px]">
                  <div className="flex items-center gap-2">
                    <StatusDot status={j.lastStatus === "success" ? "up" : j.consecutiveErrors > 2 ? "down" : "warning"} />
                    <span className="text-white/60 truncate max-w-[140px]">{j.name}</span>
                  </div>
                  <span className="text-white/25 font-mono text-[9px]">{j.schedule}</span>
                </div>
              ))}
            </div>
          )}
        </GlassCard>

        {/* Revenue */}
        <GlassCard delay={0.15}>
          <div className="flex items-center gap-2 mb-4">
            <DollarSign className="w-4 h-4 text-yellow-400" />
            <h2 className="text-sm font-medium text-white/80">Revenue</h2>
          </div>
          {revLoading || !rev ? (
            <Skeleton className="h-16 w-full" />
          ) : (
            <div className="grid grid-cols-3 gap-3">
              <div>
                <p className="text-[10px] text-white/30 mb-1">Revenue</p>
                <p className="text-lg font-semibold text-green-400">${rev.revenue.toFixed(0)}</p>
              </div>
              <div>
                <p className="text-[10px] text-white/30 mb-1">Burn</p>
                <p className="text-lg font-semibold text-red-400">${rev.burn.toFixed(0)}</p>
              </div>
              <div>
                <p className="text-[10px] text-white/30 mb-1">Net</p>
                <p className={`text-lg font-semibold ${rev.net >= 0 ? "text-green-400" : "text-red-400"}`}>
                  ${rev.net.toFixed(0)}
                </p>
              </div>
            </div>
          )}
        </GlassCard>

        {/* Content Pipeline */}
        <GlassCard delay={0.2}>
          <div className="flex items-center gap-2 mb-4">
            <FileText className="w-4 h-4 text-orange-400" />
            <h2 className="text-sm font-medium text-white/80">Content Pipeline</h2>
          </div>
          {contentLoading || !counts ? (
            <Skeleton className="h-12 w-full" />
          ) : (
            <div className="grid grid-cols-4 gap-2">
              {(["draft", "review", "approved", "published"] as const).map((stage) => (
                <div key={stage} className="text-center">
                  <p className="text-lg font-semibold text-white/80">{counts[stage]}</p>
                  <p className="text-[9px] text-white/30 capitalize">{stage}</p>
                </div>
              ))}
            </div>
          )}
        </GlassCard>

        {/* Quick Stats */}
        <GlassCard delay={0.25}>
          <div className="flex items-center gap-2 mb-4">
            <Zap className="w-4 h-4 text-cyan-400" />
            <h2 className="text-sm font-medium text-white/80">Quick Stats</h2>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <p className="text-[10px] text-white/30 mb-1">Services</p>
              <p className="text-lg font-semibold text-white/80">{services.length}</p>
            </div>
            <div>
              <p className="text-[10px] text-white/30 mb-1">Cron Jobs</p>
              <p className="text-lg font-semibold text-white/80">{jobs.length}</p>
            </div>
            <div>
              <p className="text-[10px] text-white/30 mb-1">Agents</p>
              <p className="text-lg font-semibold text-white/80">{agents.length}</p>
            </div>
            <div>
              <p className="text-[10px] text-white/30 mb-1">Content Items</p>
              <p className="text-lg font-semibold text-white/80">
                {counts ? Object.values(counts).reduce((a, b) => a + b, 0) : 0}
              </p>
            </div>
          </div>
        </GlassCard>
      </div>
    </div>
  );
}
