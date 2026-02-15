"use client";

import { GlassCard, Badge, Skeleton, EmptyState, StatusDot } from "@/components/glass-card";
import { useFetch } from "@/hooks/use-fetch";
import { Code2, GitBranch, Clock } from "lucide-react";
import { timeAgo } from "@/lib/utils";

interface Repo {
  name: string;
  path: string;
  branch: string;
  lastCommit: string;
  dirty: boolean;
  dirtyCount: number;
}

export default function CodePage() {
  const { data, loading } = useFetch<{ repos: Repo[] }>("/api/repos");
  const repos = data?.repos || [];

  return (
    <div>
      <h1 className="text-xl font-semibold text-white/90 mb-6">Code</h1>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1,2,3].map(i => <Skeleton key={i} className="h-36 w-full" />)}
        </div>
      ) : repos.length === 0 ? (
        <EmptyState icon={<Code2 className="w-8 h-8" />} title="No repositories found" description="Scanning ~/Desktop/Projects/ for git repos" />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {repos.map((repo, i) => (
            <GlassCard key={repo.name} delay={i * 0.05} hover>
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-2">
                  <Code2 className="w-4 h-4 text-blue-400" />
                  <h3 className="text-sm font-medium text-white/80">{repo.name}</h3>
                </div>
                <StatusDot status={repo.dirty ? "warning" : "up"} />
              </div>

              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <GitBranch className="w-3 h-3 text-white/30" />
                  <Badge variant="outline">{repo.branch}</Badge>
                  {repo.dirty && (
                    <Badge variant="warning">{repo.dirtyCount} dirty</Badge>
                  )}
                </div>

                {repo.lastCommit && (
                  <div className="flex items-center gap-2">
                    <Clock className="w-3 h-3 text-white/30" />
                    <span className="text-[10px] text-white/40">{timeAgo(repo.lastCommit)}</span>
                  </div>
                )}
              </div>
            </GlassCard>
          ))}
        </div>
      )}
    </div>
  );
}
