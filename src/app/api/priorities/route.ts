import { NextResponse } from "next/server";
import { readFile } from "fs/promises";
import { WORKSPACE_PATH } from "@/lib/utils";
import path from "path";

export async function GET() {
  try {
    let content = "";
    try { content = await readFile(path.join(WORKSPACE_PATH, "shared-context/priorities.md"), "utf-8"); } catch {}
    return NextResponse.json({ content });
  } catch { return NextResponse.json({ error: "Failed" }, { status: 500 }); }
}
