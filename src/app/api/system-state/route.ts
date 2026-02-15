import { NextResponse } from "next/server";
import { readFile } from "fs/promises";
import { WORKSPACE_PATH } from "@/lib/utils";
import path from "path";

export async function GET() {
  try {
    const serversPath = path.join(WORKSPACE_PATH, "state/servers.json");
    const branchPath = path.join(WORKSPACE_PATH, "state/branch-check.json");

    let servers = { services: [] };
    let branches = { repos: [] };

    try {
      servers = JSON.parse(await readFile(serversPath, "utf-8"));
    } catch { /* file may not exist */ }

    try {
      branches = JSON.parse(await readFile(branchPath, "utf-8"));
    } catch { /* file may not exist */ }

    return NextResponse.json({ servers, branches });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to read system state" },
      { status: 500 }
    );
  }
}
