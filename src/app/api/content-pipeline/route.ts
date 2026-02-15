import { NextResponse } from "next/server";
import { readFile } from "fs/promises";
import { WORKSPACE_PATH } from "@/lib/utils";
import path from "path";

export async function GET() {
  try {
    const queuePath = path.join(WORKSPACE_PATH, "content/queue.md");
    let content = "";

    try {
      content = await readFile(queuePath, "utf-8");
    } catch { /* */ }

    const pipeline = {
      draft: [] as string[],
      review: [] as string[],
      approved: [] as string[],
      published: [] as string[],
    };

    const lines = content.split("\n");
    for (const line of lines) {
      const match = line.match(/^- \[(\w+)\] (.+)$/);
      if (match) {
        const status = match[1] as keyof typeof pipeline;
        const title = match[2];
        if (pipeline[status]) {
          pipeline[status].push(title);
        }
      }
    }

    return NextResponse.json({
      pipeline,
      counts: {
        draft: pipeline.draft.length,
        review: pipeline.review.length,
        approved: pipeline.approved.length,
        published: pipeline.published.length,
      },
    });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to read content pipeline" },
      { status: 500 }
    );
  }
}
