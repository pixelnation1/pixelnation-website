import "server-only";
import { checkBotId } from "botid/server";
export type BotVerdict = "passed" | "blocked" | "unavailable";
export async function decideBot(verify:()=>Promise<{isBot:boolean}>):Promise<BotVerdict> {
  try { const result=await verify(); return result.isBot===false ? "passed" : "blocked"; }
  catch { return "unavailable"; }
}
export function verifyBot():Promise<BotVerdict> {
  return decideBot(()=>checkBotId({advancedOptions:{checkLevel:"basic"}}));
}
