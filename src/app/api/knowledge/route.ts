import { NextResponse } from "next/server";
import { readdir, readFile, stat } from "fs/promises";
import { WORKSPACE_PATH } from "@/lib/utils";
import path from "path";

async function searchFiles(dir: string, query: string, results: object[] = [], depth = 0): Promise<object[]> {
  if (depth > 3) return results;
  try {
    const entries = await readdir(dir);
    for (const entry of entries) {
      if (entry.startsWith(".") || entry === "node_modules") continue;
      const fullPath = path.join(dir, entry);
      const s = await stat(fullPath);
      if (s.isDirectory()) {
        await searchFiles(fullPath, query, results, depth + 1);
      } else if (entry.endsWith(".md") || entry.endsWith(".json")) {
        try {
          const content = await readFile(fullPath, "utf-8");
          if (content.toLowerCase().includes(query.toLowerCase())) {
            const relativePath = path.relative(WORKSPACE_PATH, fullPath);
            const lines = content.split("\n");
            const matchLine = lines.findIndex(l => l.toLowerCase().includes(query.toLowerCase()));
            const snippet = lines.slice(Math.max(0, matchLine - 1), matchLine + 3).join("\n");
            results.push({ path: relativePath, snippet, line: matchLine + 1 });
          }
        } catch {}
      }
    }
  } catch {}
  return results;
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get("q") || "";
  if (!query) return NextResponse.json({ results: [], query: "" });

  const results = await searchFiles(WORKSPACE_PATH, query);
  return NextResponse.json({ results: results.slice(0, 20), query });
}
