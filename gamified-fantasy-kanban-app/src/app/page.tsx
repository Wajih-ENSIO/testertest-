import App from "./App";
import { loadState, type GameState } from "@/lib/server";

export const dynamic = "force-dynamic";

export default async function Page() {
  let initial: GameState | null = null;
  try {
    initial = await loadState();
  } catch {
    initial = null;
  }
  return <App initial={initial} />;
}
