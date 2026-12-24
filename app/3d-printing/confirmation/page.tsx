import { Confirmation } from "./Confirmation";
export const metadata = {
  title: "Print Lab order",
  robots: { index: false, follow: false },
};
export default function Page() {
  return <Confirmation />;
}
