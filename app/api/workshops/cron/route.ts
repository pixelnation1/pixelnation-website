import { GET as run } from "../route";
export const maxDuration = 120;
export function GET(req: Request) {
  return run(
    new Request(new URL("/api/workshops?mode=cron", req.url), {
      headers: req.headers,
    }),
  );
}
