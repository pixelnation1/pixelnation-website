// The browser can describe a visit but never a quote, a ticket, or a payment.
export const actions = [
  "visit",
  "local_click",
  "mail_click",
  "start",
  "call",
  "directions",
  "track",
  "price_search",
  "print",
  "download",
] as const;
export type RepairAction = (typeof actions)[number];
const sources = [
  "TikTok",
  "YouTube Shorts",
  "YouTube",
  "Facebook",
  "Google Business Profile",
  "Google",
  "Instagram",
  "Bing",
  "Referral",
  "Other campaign",
  "Direct / unknown",
];
const pages = [
  "Home",
  "Repair catalog",
  "Start repair",
  "Mail-in",
  "Phone repair",
  "Computer repair",
  "Console repair",
  "PS5 HDMI",
  "Data recovery",
  "Board repair",
  "Appliances",
  "Android software",
  "Contact",
  "Other repair page",
  "Blog",
  "Local service",
  "Shop",
  "Other public page",
];
const devices = ["Phone", "Desktop", "Tablet"];
const aliases = new Map([
  ["facebook", "Facebook"],
  ["fb", "Facebook"],
  ["instagram", "Instagram"],
  ["ig", "Instagram"],
  ["youtube", "YouTube"],
  ["youtube_shorts", "YouTube Shorts"],
  ["yt_shorts", "YouTube Shorts"],
  ["tiktok", "TikTok"],
  ["tik_tok", "TikTok"],
  ["google", "Google"],
  ["bing", "Bing"],
  ["gbp", "Google Business Profile"],
  ["gmb", "Google Business Profile"],
  ["google_business", "Google Business Profile"],
  ["google_business_profile", "Google Business Profile"],
  ["google_maps", "Google Business Profile"],
]);
export type Attribution = { visit: string; source: string; entry: string; device: string; campaign: string };
export function campaignSlug(input: string) {
  const value = input.toLowerCase().trim();
  return /^[a-z][a-z0-9_-]{0,39}$/.test(value) && !/^(rf|pn)-|[0-9]{6}/.test(value) ? value : "";
}
export function attributionOf(value: unknown): Attribution | undefined {
  if (!value || typeof value !== "object" || Array.isArray(value)) return;
  const { visit, source, entry, device, campaign } = value as Record<string, unknown>;
  if (
    typeof visit !== "string" ||
    !/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(visit) ||
    typeof source !== "string" ||
    !sources.includes(source) ||
    typeof entry !== "string" ||
    !pages.includes(entry) ||
    typeof device !== "string" ||
    !devices.includes(device) ||
    typeof campaign !== "string" ||
    campaignSlug(campaign) !== campaign
  )
    return;
  return { visit, source, entry, device, campaign };
}
export function eventOf(input: unknown) {
  const tag = attributionOf(input);
  if (!tag) return;
  const record = input as Record<string, unknown>;
  const event = record.event as RepairAction;
  if (!actions.includes(event) || Object.keys(record).length !== 6) return;
  return { ...tag, event };
}
export function privacySignal(headers: Headers) {
  return headers.get("sec-gpc") === "1" || headers.get("dnt") === "1";
}
const aiHosts = [["chatgpt.com","chatgpt"],["chat.openai.com","chatgpt"],["perplexity.ai","perplexity"],["gemini.google.com","gemini"],["copilot.microsoft.com","copilot"],["claude.ai","claude"]] as const;
export function aiReferral(referrer:string) {
  try { const host=new URL(referrer).hostname.toLowerCase(); return aiHosts.find(([domain])=>host===domain||host==="www."+domain)?.[1]; } catch{return undefined;}
}
export function sourceCampaign(params:URLSearchParams, referrer:string){
  const engine=aiReferral(referrer);
  if(engine)return {source:"Referral",campaign:"ai-ref-"+engine};
  const tag=(params.get("utm_source")||"").trim().toLowerCase();
  const tagged=aiHosts.find(([host,key])=>tag===host||tag===key)?.[1];
  if(tagged)return {source:"Referral",campaign:"ai-tag-"+tagged};
  const campaign=campaignSlug(params.get("utm_campaign")||"");
  return {source:channel(params,referrer),campaign:/^ai-(ref|tag)-/.test(campaign)?"":campaign};
}
export function channel(params: URLSearchParams, referrer: string) {
  const source = (params.get("utm_source") || "").toLowerCase().trim().replace(/[- ]/g, "_");
  const medium = (params.get("utm_medium") || "").toLowerCase();
  if (source === "google" && ["gbp", "gmb", "local", "maps", "business_profile"].includes(medium))
    return "Google Business Profile";
  if (source === "youtube" && medium === "shorts") return "YouTube Shorts";
  if (source) return aliases.get(source) || "Other campaign";
  if (referrer) {
    try {
      const host = new URL(referrer).hostname.toLowerCase();
      const on = (domain: string) => host === domain || host.endsWith("." + domain);
      if (on("facebook.com") || on("fb.com")) return "Facebook";
      if (on("tiktok.com")) return "TikTok";
      if (on("instagram.com")) return "Instagram";
      if (on("youtube.com") || on("youtu.be")) return "YouTube";
      if (on("google.com")) return "Google";
      if (on("bing.com")) return "Bing";
      if (!on("pixelnation.co")) return "Referral";
    } catch {
      /* Empty and non-URL referrers have no reliable source. */
    }
  }
  return "Direct / unknown";
}

const publicPages = new Map([
  ["/", "Home"],
  ["/repairs", "Repair catalog"],
  ["/repair-answers", "Other repair page"],
  ["/start-repair", "Start repair"],
  ["/mail-in-repair", "Mail-in"],
  ["/contact", "Contact"],
  ["/phone-repair", "Phone repair"],
  ["/computer-repair", "Computer repair"],
  ["/console-repair", "Console repair"],
  ["/board-repair", "Board repair"],
  ["/data-recovery", "Data recovery"],
  ["/appliance-repair", "Appliances"],
  ["/appliance-repair/request", "Appliances"],
  ["/mobile-software-repair", "Android software"],
  ["/mobile-software-repair/request", "Android software"],
  ["/repair-partners", "Other repair page"],
  ["/repair-standards", "Other repair page"],
  ["/repair-bench", "Other repair page"],
  ["/3d-printing", "Shop"],
  ["/tcg", "Shop"],
  ["/techlab", "Other public page"],
  ["/training", "Other public page"],
]);
export function entryPage(path: string, query: URLSearchParams) {
  if (path === "/start-repair" && query.get("model") === "PlayStation 5" && query.get("issue") === "hdmi")
    return "PS5 HDMI";
  if (/^\/blog(?:\/|$)/.test(path)) return "Blog";
  if (/^\/locations(?:\/|$)/.test(path)) return "Local service";
  if (path.startsWith("/mail-in-repair/")) return "Mail-in";
  if (path.startsWith("/appliance-repair/")) return "Appliances";
  if (path.startsWith("/data-recovery/")) return "Data recovery";
  if (path.startsWith("/mobile-software-repair/")) return "Android software";
  if (/^\/(repairs|services|repair-bench|portfolio|knowledge)(?:\/|$)/.test(path)) return "Other repair page";
  if (["/why-choose-pixelnation", "/about", "/training-courses", "/technician-resources"].includes(path))
    return "Other public page";
  return publicPages.get(path);
}
