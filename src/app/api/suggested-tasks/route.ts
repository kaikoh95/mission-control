import { NextResponse } from "next/server";
import { readFile, writeFile } from "fs/promises";
import { WORKSPACE_PATH } from "@/lib/utils";
import path from "path";

const TASKS_PATH = () => path.join(WORKSPACE_PATH, "state/suggested-tasks.json");

export async function GET() {
  try {
    let data = { tasks: [] };
    try { data = JSON.parse(await readFile(TASKS_PATH(), "utf-8")); } catch {}
    return NextResponse.json(data);
  } catch { return NextResponse.json({ error: "Failed" }, { status: 500 }); }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { taskId, action } = body;
    const data = JSON.parse(await readFile(TASKS_PATH(), "utf-8"));
    const task = data.tasks.find((t: { id: string }) => t.id === taskId);
    if (!task) return NextResponse.json({ error: "Not found" }, { status: 404 });
    task.status = action === "approve" ? "approved" : "rejected";
    await writeFile(TASKS_PATH(), JSON.stringify(data, null, 2));
    return NextResponse.json({ success: true, task });
  } catch { return NextResponse.json({ error: "Failed" }, { status: 500 }); }
}
