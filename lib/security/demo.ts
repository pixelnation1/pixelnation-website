import type { SecuritySnapshot } from "@/lib/security/types";
export const DEMO_SECURITY: SecuritySnapshot = {
  reviews:[
    {id:"00000000-0000-4000-8000-000000000001",inquiry_id:"00000000-0000-4000-8000-000000000011",received_at:"2026-12-22T14:05:00Z",name:"Example sender",email:"sample@example.test",phone:"5550100100",service:"General Question",message:"Synthetic message held for manual review. No real person or message is shown in this preview.",client_ip:"192.0.2.12",user_agent:"Example browser",reason:"directed_abuse",status:"new"},
    {id:"00000000-0000-4000-8000-000000000002",inquiry_id:"00000000-0000-4000-8000-000000000012",received_at:"2026-12-21T19:24:00Z",name:"Example restricted sender",email:"review@example.test",phone:"",service:"Phone Repair",message:"Synthetic sender restriction example.",client_ip:"198.51.100.3",user_agent:"Example browser",reason:"review_sender",status:"reviewed"},
  ],
  rules:[{id:"00000000-0000-4000-8000-000000000003",kind:"email",value:"review@example.test",active:true,created_at:"2026-12-21T19:24:00Z"}],
  audit:[{id:"00000000-0000-4000-8000-000000000004",occurred_at:"2026-12-21T19:25:00Z",action:"review",target_id:"00000000-0000-4000-8000-000000000002"}],
};
