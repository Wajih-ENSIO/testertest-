import { NextResponse } from "next/server";
import { loadState, moveTask } from "@/lib/server";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const taskId = String(body.taskId ?? "");
  const toColumnId = String(body.columnId ?? "");
  const orderedIds: string[] = Array.isArray(body.orderedIds) ? body.orderedIds.map(String) : [];
  if (!taskId || !toColumnId) {
    return NextResponse.json({ error: "taskId and columnId are required" }, { status: 400 });
  }
  const { fx } = await moveTask(taskId, toColumnId, orderedIds);
  const state = await loadState();
  return NextResponse.json({ state, fx });
}
