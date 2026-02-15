"use client";

import { useParams } from "next/navigation";
import { useFetch } from "@/hooks/use-fetch";
import { GlassCard, Badge, Skeleton, EmptyState } from "@/components/glass-card";
import { ArrowLeft, FileText, Package } from "lucide-react";
import Link from "next/link";

interface EcosystemProduct {
  name: string;
  slug: string;
  description: string;
  status: string;
  files: string[];
  readme: string;
}

export default function EcosystemDetailPage() {
  const params = useParams();
  const slug = params.slug as string;
  const { data, loading } = useFetch<EcosystemProduct>(`/api/ecosystem/${slug}`);

  if (loading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-48" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (!data || !data.name) {
    return <EmptyState icon={<Package className="w-8 h-8" />} title="Product not found" />;
  }

  return (
    <div>
      <Link href="/knowledge?tab=ecosystem" className="flex items-center gap-2 text-xs text-white/40 hover:text-white/60 mb-4 transition-colors">
        <ArrowLeft className="w-3 h-3" /> Back to Ecosystem
      </Link>

      <div className="flex items-center gap-3 mb-6">
        <h1 className="text-xl font-semibold text-white/90">{data.name}</h1>
        <Badge variant={data.status === "Active" ? "success" : "warning"}>{data.status}</Badge>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2">
          <GlassCard>
            <h2 className="text-sm font-medium text-white/80 mb-3">Overview</h2>
            <p className="text-xs text-white/50 mb-4">{data.description}</p>

            {data.readme ? (
              <div>
                <h3 className="text-xs font-medium text-white/60 mb-2">README</h3>
                <div className="text-xs text-white/40 whitespace-pre-wrap bg-white/[0.02] rounded-lg p-4 max-h-96 overflow-y-auto font-mono">
                  {data.readme}
                </div>
              </div>
            ) : (
              <p className="text-[10px] text-white/25">No README found</p>
            )}
          </GlassCard>
        </div>

        <div>
          <GlassCard delay={0.05}>
            <h2 className="text-sm font-medium text-white/80 mb-3">Files</h2>
            {data.files.length === 0 ? (
              <p className="text-[10px] text-white/25">No files found</p>
            ) : (
              <div className="space-y-1">
                {data.files.map((f) => (
                  <div key={f} className="flex items-center gap-2 text-xs text-white/50 p-1.5 rounded hover:bg-white/[0.03]">
                    <FileText className="w-3 h-3 text-white/30" />
                    <span className="truncate">{f}</span>
                  </div>
                ))}
              </div>
            )}
          </GlassCard>
        </div>
      </div>
    </div>
  );
}
