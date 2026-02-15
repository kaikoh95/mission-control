import { NextResponse } from "next/server";
import { readdir, stat } from "fs/promises";
import { execSync } from "child_process";
import path from "path";
import os from "os";

export async function GET() {
  try {
    const projectsDir = path.join(os.homedir(), "Desktop/Projects");
    let repos: object[] = [];

    try {
      const entries = await readdir(projectsDir);
      for (const entry of entries) {
        const fullPath = path.join(projectsDir, entry);
        const s = await stat(fullPath);
        if (!s.isDirectory()) continue;
        try {
          const gitDir = path.join(fullPath, ".git");
          await stat(gitDir);
          let branch = "unknown", lastCommit = "", dirty = false, dirtyCount = 0;
          try { branch = execSync("git rev-parse --abbrev-ref HEAD", { cwd: fullPath }).toString().trim(); } catch {}
          try { lastCommit = execSync("git log -1 --format=%ci", { cwd: fullPath }).toString().trim(); } catch {}
          try { const st = execSync("git status --porcelain", { cwd: fullPath }).toString().trim(); dirty = st.length > 0; dirtyCount = st.split("\n").filter(Boolean).length; } catch {}
          repos.push({ name: entry, path: fullPath, branch, lastCommit, dirty, dirtyCount });
        } catch { /* not a git repo */ }
      }
    } catch { /* projects dir may not exist */ }

    return NextResponse.json({ repos });
  } catch { return NextResponse.json({ error: "Failed" }, { status: 500 }); }
}
