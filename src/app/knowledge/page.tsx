"use client";

import { Suspense, useState } from "react";
import { TabBar } from "@/components/tab-bar";
import { GlassCard, Badge, EmptyState, Skeleton } from "@/components/glass-card";
import { useSearchParams } from "next/navigation";
import { BookOpen, Search, Package, ExternalLink, ArrowRight } from "lucide-react";
import Link from "next/link";

const tabs = [
  { id: "knowledge", label: "Knowledge" },
  { id: "ecosystem", label: "Ecosystem" },
];

interface SearchResult {
  path: string;
  snippet: string;
  line: number;
}

const ecosystemProducts = [
  { name: "Maine Klaw", slug: "maine-klaw", status: "Active", health: "healthy", desc: "Primary AI agent on OpenClaw" },
  { name: "Devil's Workshop", slug: "devils-workshop", status: "Active", health: "healthy", desc: "Angel vs Devil debate app" },
  { name: "Mission Control", slug: "mission-control", status: "Development", health: "building", desc: "Agent command center dashboard" },
  { name: "Bot Relay", slug: "bot-relay", status: "Active", health: "healthy", desc: "Maine ↔ Sasha communication bridge" },
];

function KnowledgeContent() {
  const searchParams = useSearchParams();
  const tab = searchParams.get("tab") || "knowledge";

  return (
    <div>
      <h1 className="text-xl font-semibold text-white/90 mb-4">Knowledge</h1>
      <TabBar tabs={tabs} defaultTab="knowledge" />
      {tab === "knowledge" && <KnowledgeTab />}
      {tab === "ecosystem" && <EcosystemTab />}
    </div>
  );
}

function KnowledgeTab() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  const search = async () => {
    if (!query.trim()) return;
    setLoading(true);
    setSearched(true);
    try {
      const res = await fetch(`/api/knowledge?q=${encodeURIComponent(query)}`);
      const data = await res.json();
      setResults(data.results || []);
    } catch {
      setResults([]);
    }
    setLoading(false);
  };

  return (
    <div>
      <GlassCard className="mb-4">
        <div className="flex gap-2">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && search()}
              placeholder="Search workspace files..."
              className="w-full bg-white/[0.03] border border-white/[0.06] rounded-xl pl-10 pr-4 py-2.5 text-xs text-white/80 placeholder:text-white/20 focus:outline-none focus:border-blue-500/30"
            />
          </div>
          <button onClick={search} className="px-4 py-2.5 rounded-xl bg-blue-500/20 text-blue-400 hover:bg-blue-500/30 transition-colors text-xs">
            Search
          </button>
        </div>
      </GlassCard>

      {loading ? (
        <div className="space-y-2">{[1,2,3].map(i => <Skeleton key={i} className="h-20 w-full" />)}</div>
      ) : searched && results.length === 0 ? (
        <EmptyState icon={<Search className="w-8 h-8" />} title="No results" description={`Nothing found for "${query}"`} />
      ) : (
        <div className="space-y-3">
          {results.map((r, i) => (
            <GlassCard key={i} delay={i * 0.03} className="!p-4">
              <div className="flex items-center gap-2 mb-2">
                <Badge variant="outline">{r.path}</Badge>
                <span className="text-[9px] text-white/25">line {r.line}</span>
              </div>
              <pre className="text-xs text-white/50 whitespace-pre-wrap font-mono bg-white/[0.02] rounded-lg p-2">
                {r.snippet}
              </pre>
            </GlassCard>
          ))}
        </div>
      )}
    </div>
  );
}

function EcosystemTab() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {ecosystemProducts.map((p, i) => (
        <Link key={p.slug} href={`/ecosystem/${p.slug}`}>
          <GlassCard delay={i * 0.05} hover>
            <div className="flex items-start justify-between mb-2">
              <div>
                <h3 className="text-sm font-medium text-white/80">{p.name}</h3>
                <p className="text-[10px] text-white/40 mt-0.5">{p.desc}</p>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant={p.status === "Active" ? "success" : "warning"}>{p.status}</Badge>
              </div>
            </div>
            <div className="flex items-center justify-between mt-3">
              <div className="flex items-center gap-2">
                <span className={`status-dot ${p.health === "healthy" ? "up" : "warning"}`} />
                <span className="text-[10px] text-white/30 capitalize">{p.health}</span>
              </div>
              <ArrowRight className="w-3 h-3 text-white/20" />
            </div>
          </GlassCard>
        </Link>
      ))}
    </div>
  );
}

export default function KnowledgePage() {
  return <Suspense fallback={<Skeleton className="h-96 w-full" />}><KnowledgeContent /></Suspense>;
}
