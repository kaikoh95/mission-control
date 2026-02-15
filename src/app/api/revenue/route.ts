import { NextResponse } from "next/server";
import { readFile } from "fs/promises";
import { WORKSPACE_PATH } from "@/lib/utils";
import path from "path";

export async function GET() {
  try {
    const revPath = path.join(WORKSPACE_PATH, "state/revenue.json");
    let revenue = { currentMonth: { revenue: 0, burn: 0, net: 0 } };

    try {
      revenue = JSON.parse(await readFile(revPath, "utf-8"));
    } catch { /* */ }

    return NextResponse.json(revenue);
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to read revenue" },
      { status: 500 }
    );
  }
}
