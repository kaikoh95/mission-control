import { NextResponse } from "next/server";
import os from "os";

export async function GET() {
  const uptime = process.uptime();
  const mem = process.memoryUsage();
  return NextResponse.json({
    status: "ok",
    uptime: `${Math.floor(uptime / 3600)}h ${Math.floor((uptime % 3600) / 60)}m`,
    memory: { rss: `${Math.round(mem.rss / 1024 / 1024)}MB`, heap: `${Math.round(mem.heapUsed / 1024 / 1024)}MB` },
    hostname: os.hostname(),
    platform: os.platform(),
    nodeVersion: process.version,
  });
}
