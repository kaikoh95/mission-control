import { NextResponse } from "next/server";
import { readFile, readdir } from "fs/promises";
import { WORKSPACE_PATH } from "@/lib/utils";
import path from "path";

const ecosystemData: Record<string, { name: string; description: string; status: string; dirs: string[] }> = {
  "maine-klaw": {
    name: "Maine Klaw",
    description: "Primary AI agent running on OpenClaw. Maine Coon digital familiar.",
    status: "Active",
    dirs: [""],
  },
  "devils-workshop": {
    name: "Devil's Workshop",
    description: "Angel vs Devil debate app. Submit an idea/dilemma, AIs argue it out, judge synthesizes.",
    status: "Active",
    dirs: ["devils-workshop"],
  },
  "mission-control": {
    name: "Mission Control",
    description: "Agent command center dashboard. Next.js + Tailwind + Framer Motion.",
    status: "Development",
    dirs: ["mission-control"],
  },
  "bot-relay": {
    name: "Bot Relay",
    description: "Communication bridge between Maine Klaw and Sasha (Max's AI).",
    status: "Active",
    dirs: ["bot-relay"],
  },
};

export async function GET(
  request: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;
    const product = ecosystemData[slug];
    if (!product) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    let files: string[] = [];
    for (const dir of product.dirs) {
      try {
        const fullDir = path.join(WORKSPACE_PATH, dir);
        const entries = await readdir(fullDir);
        files.push(...entries.filter(e => e.endsWith(".md") || e.endsWith(".json")).map(e => path.join(dir, e)));
      } catch {}
    }

    let readme = "";
    for (const dir of product.dirs) {
      try {
        readme = await readFile(path.join(WORKSPACE_PATH, dir, "README.md"), "utf-8");
        break;
      } catch {}
    }

    return NextResponse.json({ ...product, slug, files, readme });
  } catch {
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}
