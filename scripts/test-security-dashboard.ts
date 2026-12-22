import assert from "node:assert/strict";
import {normalizeSender} from "../lib/security/types";
import {parseSecurityAction} from "../lib/security/actions";
import {decideBot} from "../lib/security/bot-check";
async function main(){
  assert.equal(normalizeSender("email"," Test@Example.COM "),"test@example.com");
  assert.equal(normalizeSender("email","*"),null);
  assert.equal(normalizeSender("phone","+1 (620) 555-0101"),"6205550101");
  assert.equal(normalizeSender("phone","123"),null);
  assert.deepEqual(parseSecurityAction({action:"add_rule",kind:"email",value:" TEST@EXAMPLE.COM ",actor:"spoof"}),{action:"add_rule",kind:"email",value:"test@example.com"});
  for(const invalid of [{action:"delete",id:"00000000-0000-4000-8000-000000000001"},{action:"review",id:"invalid"},{action:"add_rule",kind:"ip",value:"192.0.2.1"},{action:"add_rule",kind:"email",value:"*"},null])assert.equal(parseSecurityAction(invalid),null);
  assert.equal(await decideBot(async()=>({isBot:false})),"passed");
  assert.equal(await decideBot(async()=>({isBot:true})),"blocked");
  assert.equal(await decideBot(async()=>{throw new Error("unavailable")}),"unavailable");
  console.log("PASS: sender matching, action validation, no caller-selected owner, CAPTCHA accept/reject/outage.");
}
main().catch(error=>{console.error(error);process.exitCode=1});
