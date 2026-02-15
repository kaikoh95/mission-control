"use client";

import { Suspense } from "react";
import { TabBar } from "@/components/tab-bar";
import { GlassCard, Badge, EmptyState, Skeleton } from "@/components/glass-card";
import { useSearchParams } from "next/navigation";
import { Radio, Users, MessageCircle, Bell } from "lucide-react";

const tabs = [
  { id: "comms", label: "Comms" },
  { id: "crm", label: "CRM" },
];

const demoComms = [
  { platform: "Telegram", group: "KlawKohders", message: "Kai: read and implement this X post", time: "06:03", badge: "telegram" },
  { platform: "Telegram", group: "Maine x Sasha", message: "Sasha: hey what's up?", time: "05:45", badge: "telegram" },
  { platform: "Telegram", group: "Bonks & Stinks", message: "Jie Hong: anyone watching the game?", time: "22:10", badge: "telegram" },
];

const crmStages = ["Prospect", "Contacted", "Meeting", "Proposal", "Active"];
const demoClients = [
  { name: "Demo Client A", stage: "Active", contact: "demo@example.com", lastInteraction: "2 days ago" },
  { name: "Demo Client B", stage: "Prospect", contact: "demo2@example.com", lastInteraction: "1 week ago" },
];

function CommsContent() {
  const searchParams = useSearchParams();
  const tab = searchParams.get("tab") || "comms";

  return (
    <div>
      <h1 className="text-xl font-semibold text-white/90 mb-4">Communications</h1>
      <TabBar tabs={tabs} defaultTab="comms" />
      {tab === "comms" && <CommsTab />}
      {tab === "crm" && <CRMTab />}
    </div>
  );
}

function CommsTab() {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      <GlassCard>
        <div className="flex items-center gap-2 mb-4">
          <MessageCircle className="w-4 h-4 text-blue-400" />
          <h3 className="text-sm font-medium text-white/80">Recent Messages</h3>
        </div>
        <div className="space-y-2">
          {demoComms.map((c, i) => (
            <div key={i} className="p-3 rounded-lg bg-white/[0.02] hover:bg-white/[0.04] transition-colors">
              <div className="flex items-center justify-between mb-1">
                <div className="flex items-center gap-2">
                  <Badge variant={c.badge === "telegram" ? "default" : "outline"}>{c.platform}</Badge>
                  <span className="text-[10px] text-white/40">{c.group}</span>
                </div>
                <span className="text-[9px] text-white/25">{c.time}</span>
              </div>
              <p className="text-xs text-white/60">{c.message}</p>
            </div>
          ))}
        </div>
      </GlassCard>

      <GlassCard delay={0.05}>
        <div className="flex items-center gap-2 mb-4">
          <Bell className="w-4 h-4 text-yellow-400" />
          <h3 className="text-sm font-medium text-white/80">Notifications</h3>
        </div>
        <EmptyState icon={<Bell className="w-6 h-6" />} title="No new notifications" description="All caught up!" />
      </GlassCard>
    </div>
  );
}

function CRMTab() {
  return (
    <div className="flex gap-4 overflow-x-auto pb-4">
      {crmStages.map((stage, i) => {
        const clients = demoClients.filter(c => c.stage === stage);
        return (
          <GlassCard key={stage} delay={i * 0.05} className="min-w-[240px] flex-shrink-0">
            <div className="flex items-center gap-2 mb-4">
              <Users className="w-4 h-4 text-purple-400" />
              <h3 className="text-sm font-medium text-white/80">{stage}</h3>
              <Badge variant="outline">{clients.length}</Badge>
            </div>
            <div className="space-y-2 min-h-[120px]">
              {clients.length === 0 ? (
                <p className="text-[10px] text-white/20 text-center py-8">Empty</p>
              ) : (
                clients.map((c, j) => (
                  <div key={j} className="p-3 rounded-lg bg-white/[0.02]">
                    <p className="text-xs text-white/70 font-medium">{c.name}</p>
                    <p className="text-[10px] text-white/40 mt-1">{c.contact}</p>
                    <p className="text-[10px] text-white/25 mt-1">{c.lastInteraction}</p>
                  </div>
                ))
              )}
            </div>
          </GlassCard>
        );
      })}
    </div>
  );
}

export default function CommsPage() {
  return <Suspense fallback={<Skeleton className="h-96 w-full" />}><CommsContent /></Suspense>;
}
