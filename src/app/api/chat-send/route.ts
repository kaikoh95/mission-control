import { NextResponse } from "next/server";
import { writeFile, mkdir } from "fs/promises";
import { WORKSPACE_PATH } from "@/lib/utils";
import path from "path";

export async function POST(request: Request) {
  try {
    const { message } = await request.json();
    if (!message || typeof message !== "string") {
      return NextResponse.json({ error: "Message required" }, { status: 400 });
    }

    const queueDir = path.join(WORKSPACE_PATH, "state");
    await mkdir(queueDir, { recursive: true });

    const queueFile = path.join(queueDir, "chat-queue.json");
    const entry = {
      message: message.slice(0, 2000),
      timestamp: new Date().toISOString(),
      source: "mission-control",
    };

    await writeFile(queueFile, JSON.stringify(entry, null, 2));
    return NextResponse.json({ success: true, queued: entry });
  } catch {
    return NextResponse.json({ error: "Failed to queue message" }, { status: 500 });
  }
}
