import { DeskView } from "../../../../components/DeskView";

// The same Desk shell as /inbox, with this draft open in the review gate.
// Keeps /review/[id] as a real, bookmarkable address.
export default async function ReviewPage({ params }: PageProps<"/review/[id]">) {
  const { id } = await params;
  return <DeskView selectedId={id} />;
}
