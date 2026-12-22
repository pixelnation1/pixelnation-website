import { SAMPLE_ENROLLMENTS,type Enrollment } from "./dashboard";
// Fictional cases only. No real emails, customer IDs or learner data.
export const INVOICE_FIXTURES:Enrollment[]=[
  ...SAMPLE_ENROLLMENTS.map(e=>({...e})),
  {id:"invoice-demo-jan",name:"Demo · January applicant",optionId:"level2-jan",stage:"inquiry",paidCents:0,preference:"deposit",note:"Fictional applicant"},
  {id:"invoice-demo-bootcamp",name:"Demo · Bootcamp applicant",optionId:"bootcamp-spring",stage:"inquiry",paidCents:0,preference:"deposit",note:"Fictional applicant"},
  {id:"invoice-demo-waitlist",name:"Demo · May applicant",optionId:"level1-may",stage:"waitlisted",paidCents:0,preference:"full",note:"Fictional waitlist entry"}
];
