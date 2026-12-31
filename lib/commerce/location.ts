import "server-only";
import {
  connection as base,
  requestOptions,
} from "@/lib/print-lab/square-stock";
// Never redirect orders to a different city or an ambiguous merchant location.
export async function tcgConnection() {
  const config = base();
  if (!config?.live) return null;
  const { locations } = await config.client.locations.list(requestOptions);
  const matches = locations?.filter(
    (l) =>
      l.status === "ACTIVE" &&
      l.currency === "USD" &&
      l.address?.locality?.toLowerCase() === "emporia" &&
      l.address.administrativeDistrictLevel1 === "KS",
  );
  const site =
    matches?.find((l) => l.id === config.location) ??
    (matches?.length === 1 ? matches[0] : null);
  if (!site?.id) return null;
  return { ...config, location: site.id };
}
