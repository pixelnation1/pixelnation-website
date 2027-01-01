import { RepairAnswerSection } from "@/components/seo/RepairAnswerCards";
import { answersFor } from "@/lib/seo/repair-answers";
import { PS5_HDMI_QUOTE } from "@/lib/console-hdmi";
import { RepairServiceDetails } from "@/components/services/RepairServiceDetails";
import { RepairServiceIntro } from "@/components/services/RepairServiceIntro";
import { BoardRepairStructuredData } from "@/components/services/BoardRepairStructuredData";
import { BOARD_REPAIR_METADATA, BOARD_REPAIR_PRICING, BOARD_REPAIR_PRICING_NOTE } from "@/lib/board-repair-page";
import { getRepairPageFaqBundle } from "@/lib/faq/page-helpers";
import { createPageMetadataFromLegacy } from "@/lib/seo/metadata";

export const metadata = createPageMetadataFromLegacy({
  ...BOARD_REPAIR_METADATA,
  title: "Circuit Board Repair & Microsoldering in Emporia, KS | PixelNation",
  description: "See starting prices for board repair in Emporia. We inspect damaged connectors, shorts and no-power faults. Local drop-off and nationwide mail-in available.",
  titleAbsolute: true,
});
const { items: questions } = getRepairPageFaqBundle("board-repair");

export default function BoardRepairPage() {
  return (
    <article>
      <BoardRepairStructuredData />
      <RepairServiceIntro category="board-repair" />
      <RepairServiceDetails category="board-repair" questions={questions}>
        <details open id="pricing" className="mt-4 scroll-mt-24 border-t border-card-border">
          <summary className="cursor-pointer py-3 font-semibold">Board repair pricing · from {BOARD_REPAIR_PRICING[0].price}</summary>
          <p className="mb-3 text-sm text-muted">{BOARD_REPAIR_PRICING_NOTE}</p>
          <dl className="max-w-md divide-y divide-card-border text-sm">
            {BOARD_REPAIR_PRICING.map(({ title, price }) => (
              <div key={title} className="flex justify-between gap-4 py-2"><dt>{title}</dt><dd>From {price}</dd></div>
            ))}
          </dl>
          <p className="mt-3 text-sm text-muted">{PS5_HDMI_QUOTE}</p>
        </details>
      </RepairServiceDetails>
    <RepairAnswerSection items={answersFor("Board repair")} />
</article>
  );
}
