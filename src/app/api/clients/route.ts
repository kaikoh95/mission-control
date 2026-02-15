import { NextResponse } from "next/server";
import { readdir, readFile } from "fs/promises";
import { WORKSPACE_PATH } from "@/lib/utils";
import path from "path";

export async function GET() {
  try {
    const clientsDir = path.join(WORKSPACE_PATH, "clients");
    const clients: object[] = [];

    try {
      const files = await readdir(clientsDir);
      for (const file of files.filter(f => f.endsWith(".md"))) {
        try {
          const content = await readFile(path.join(clientsDir, file), "utf-8");
          const name = file.replace(".md", "").replace(/-/g, " ");
          const lines = content.split("\n");
          const statusMatch = lines.find(l => l.toLowerCase().includes("status:"));
          const status = statusMatch ? statusMatch.split(":")[1]?.trim() : "Unknown";
          clients.push({ name, file, status, preview: content.slice(0, 200) });
        } catch {}
      }
    } catch { /* clients dir may not exist */ }

    return NextResponse.json({ clients });
  } catch {
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}
