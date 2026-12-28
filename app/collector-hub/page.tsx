export const metadata = {
  title: "Collector Hub | PixelNation",
  description: "Organize your trading cards by National Pokédex number, set or binder with TCG Kingdoms.",
  alternates: {canonical: "/collector-hub"},
};

export default function CollectorHub(){
 return <section className="mx-auto max-w-5xl px-5 py-16 sm:py-24">
 <p className="font-bold uppercase tracking-widest text-accent">PixelNation × TCG Kingdoms</p>
 <h1 className="mt-3 text-5xl font-bold text-foreground">Collector Hub</h1>
 <p className="mt-5 max-w-xl text-lg text-muted">Every Pikachu together. Every printing distinct. Turn a batch of scans into a digital binder you can sort, search and take back to Excel.</p>
 <ol className="my-9 grid gap-4 sm:grid-cols-3">
 {[
 ["01 · Scan","Scan in TCGplayer and export a collection CSV. Already tracking cards? Use an Excel workbook."],
 ["02 · Review","Choose a binder and check your preview. Correct any unassigned Pokédex numbers before you save."],
 ["03 · Collect","Find extras, compare a set against the catalog and add missing cards to your wishlist."]
 ].map(([heading,detail])=><li key={heading} className="rounded-2xl border border-accent/30 p-5"><strong className="text-lg text-accent">{heading}</strong><p className="mt-2 text-muted">{detail}</p></li>)}
 </ol>
 <a className="inline-block rounded-xl bg-accent px-6 py-4 font-bold text-background" href="https://tcgkingdoms.com/account/collector">Continue to TCG Kingdoms →</a>
 <p className="mt-4 text-sm text-muted">Sign in with your TCG Kingdoms account. Your collection starts private. Importing never lists a card for sale.</p>
 </section>
}
