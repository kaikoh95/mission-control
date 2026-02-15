import { NextResponse } from "next/server";
import { readFile } from "fs/promises";
import { WORKSPACE_PATH } from "@/lib/utils";
import path from "path";

export async function GET() {
  try {
    const registryPath = path.join(WORKSPACE_PATH, "agents/registry.json");
    let registry = { agents: [] };

    try {
      registry = JSON.parse(await readFile(registryPath, "utf-8"));
    } catch { /* file may not exist */ }

    return NextResponse.json(registry);
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to read agents" },
      { status: 500 }
    );
  }
}
