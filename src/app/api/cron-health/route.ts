import { NextResponse } from "next/server";
import { readFile } from "fs/promises";
import { WORKSPACE_PATH } from "@/lib/utils";
import path from "path";

export async function GET() {
  try {
    const cronsPath = path.join(WORKSPACE_PATH, "state/crons.json");
    let crons = { jobs: [] };

    try {
      crons = JSON.parse(await readFile(cronsPath, "utf-8"));
    } catch { /* file may not exist */ }

    return NextResponse.json(crons);
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to read cron health" },
      { status: 500 }
    );
  }
}
