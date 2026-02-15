"use client";

import { GlassCard, Badge, Skeleton, EmptyState } from "@/components/glass-card";
import { useFetch } from "@/hooks/use-fetch";
import { FileText, PenLine, Eye, CheckCircle, Globe } from "lucide-react";

const stageConfig = {
  draft: { label: "Draft", icon: PenLine, color: "text-yellow-400" },
  review: { label: "Review", icon: Eye, color: "text-blue-400" },
  approved: { label: "Approved", icon: CheckCircle, color: "text-green-400" },
  published: { label: "Published", icon: Globe, color: "text-purple-400" },
};

export default function ContentPage() {
  const { data, loading } = useFetch<{
    pipeline: { draft: string[]; review: string[]; approved: string[]; published: string[] };
    counts: Record<string, number>;
  }>("/api/content-pipeline", 15000);

  const pipeline = data?.pipeline;

  return (
    <div>
      <h1 className="text-xl font-semibold text-white/90 mb-6">Content Pipeline</h1>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1,2,3,4].map(i => <Skeleton key={i} className="h-48 w-full" />)}
        </div>
      ) : !pipeline ? (
        <EmptyState icon={<FileText className="w-8 h-8" />} title="No content" description="Add items to content/queue.md" />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {(Object.keys(stageConfig) as Array<keyof typeof stageConfig>).map((stage, i) => {
            const config = stageConfig[stage];
            const Icon = config.icon;
            const items = pipeline[stage] || [];

            return (
              <GlassCard key={stage} delay={i * 0.05}>
                <div className="flex items-center gap-2 mb-4">
                  <Icon className={`w-4 h-4 ${config.color}`} />
                  <h2 className="text-sm font-medium text-white/80">{config.label}</h2>
                  <Badge variant="outline">{items.length}</Badge>
                </div>
                <div className="space-y-2 min-h-[100px]">
                  {items.length === 0 ? (
                    <p className="text-[10px] text-white/20 text-center py-8">Empty</p>
                  ) : (
                    items.map((item, j) => (
                      <div key={j} className="p-3 rounded-lg bg-white/[0.02] hover:bg-white/[0.04] transition-colors cursor-pointer">
                        <p className="text-xs text-white/70">{item}</p>
                      </div>
                    ))
                  )}
                </div>
              </GlassCard>
            );
          })}
        </div>
      )}
    </div>
  );
}
