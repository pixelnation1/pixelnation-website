import "server-only";
import { requireBlogAdmin } from "@/lib/blog/auth";
import { AuthError } from "@/lib/communities/auth";

// The Vercel preview does not have the production service-role key.
// Existing blog-authorized accounts may test fictional data ONLY outside production.
export async function requireInvoicePreviewAdmin(){
  if(process.env.VERCEL_ENV==="production")throw new AuthError("forbidden","Invoice testing is disabled in production.");
  return requireBlogAdmin();
}
