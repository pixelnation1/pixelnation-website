import { RECOVERY_PRICE } from "@/lib/data-recovery-center";

export function RecoveryPricing() {
  return <div className="rounded-2xl border border-accent-secondary/40 bg-card p-5 sm:p-7">
    <h2 className="text-lg font-semibold">Data recovery pricing</h2>
    <p className="mt-2 text-3xl font-bold tracking-tight text-accent sm:text-4xl">{RECOVERY_PRICE.display}</p>
    <p className="mt-2 text-sm leading-relaxed text-muted">{RECOVERY_PRICE.description}</p>
    <p className="mt-4 border-t border-card-border pt-3 text-xs text-muted">This is not a guaranteed quote or a promise of recovery. We confirm the scope and charges before you authorize paid work.</p>
  </div>;
}
