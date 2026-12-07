import { KathaReaderClient } from "@/components/KathaReaderClient";

export function generateStaticParams() {
  return Array.from({ length: 20 }, (_, idx) => ({
    id: String(idx + 1),
  }));
}

export default function KathaPage({
  params,
}: {
  params: { id: string };
}) {
  const chapterId = Math.min(20, Math.max(1, Number(params.id) || 1));
  return <KathaReaderClient chapterId={chapterId} />;
}
