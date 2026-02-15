import { NextResponse } from "next/server";
import { readFile } from "fs/promises";
import { WORKSPACE_PATH } from "@/lib/utils";
import path from "path";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const registryPath = path.join(WORKSPACE_PATH, "agents/registry.json");
    const registry = JSON.parse(await readFile(registryPath, "utf-8"));
    const agent = registry.agents.find((a: { id: string }) => a.id === id);

    if (!agent) {
      return NextResponse.json({ error: "Agent not found" }, { status: 404 });
    }

    let soul = "";
    let rules = "";

    try {
      if (agent.soulFile) {
        soul = await readFile(path.join(WORKSPACE_PATH, agent.soulFile), "utf-8");
      }
    } catch { /* */ }

    try {
      if (agent.rulesFile) {
        rules = await readFile(path.join(WORKSPACE_PATH, agent.rulesFile), "utf-8");
      }
    } catch { /* */ }

    return NextResponse.json({ ...agent, soul, rules });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to read agent details" },
      { status: 500 }
    );
  }
}
