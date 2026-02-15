import { NextResponse } from "next/server";
import { readFile, readdir } from "fs/promises";
import path from "path";
import os from "os";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const limit = parseInt(searchParams.get("limit") || "50");
  const sessionDir = path.join(os.homedir(), ".openclaw/sessions");

  try {
    const files = await readdir(sessionDir);
    const jsonlFiles = files.filter(f => f.endsWith(".jsonl")).sort().reverse().slice(0, 5);

    const messages: object[] = [];
    for (const file of jsonlFiles) {
      try {
        const content = await readFile(path.join(sessionDir, file), "utf-8");
        const lines = content.trim().split("\n").filter(Boolean);
        for (const line of lines.slice(-limit)) {
          try {
            const msg = JSON.parse(line);
            if (msg.role && msg.content) {
              messages.push({
                role: msg.role,
                content: typeof msg.content === "string" ? msg.content.slice(0, 500) : "[complex content]",
                timestamp: msg.timestamp || null,
                session: file.replace(".jsonl", "").slice(0, 8),
              });
            }
          } catch {}
        }
      } catch {}
    }

    return NextResponse.json({ messages: messages.slice(-limit), total: messages.length });
  } catch {
    return NextResponse.json({ messages: [], total: 0 });
  }
}
