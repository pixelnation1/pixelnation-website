import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { AuthError } from "@/lib/communities/auth";
import { requireInvoicePreviewAdmin } from "@/lib/academy/invoice-preview-auth";
import { createPageMetadata } from "@/lib/seo/metadata";
import { centralToday } from "@/lib/training-program";
import { sandboxConfigured } from "@/lib/academy/square-invoices";
import { AcademyInvoicePreview } from "@/components/training/AcademyInvoicePreview";

export const dynamic="force-dynamic";
export const metadata=createPageMetadata({title:"Academy invoice workflow | PixelNation",titleAbsolute:true,description:"Private Academy invoicing preview.",path:"/admin/academy/invoicing",noIndex:true});

export default async function AcademyInvoicingPage(){
  if(process.env.VERCEL_ENV==="production")notFound();
  try {await requireInvoicePreviewAdmin();}
  catch(error){
    if(error instanceof AuthError&&error.reason==="unauthenticated")redirect("/login?next=%2Fadmin%2Facademy%2Finvoicing");
    return <main className="mx-auto max-w-xl px-4 py-16"><h1 className="text-2xl font-bold">Preview administrator access required</h1><p className="mt-3 text-muted">This invoice test workspace requires an active authorized PixelNation account.</p><Link className="mt-5 inline-block text-accent-secondary underline" href="/account">Return to account</Link></main>;
  }
  return <AcademyInvoicePreview today={centralToday()} sandboxReady={sandboxConfigured()}/>;
}
