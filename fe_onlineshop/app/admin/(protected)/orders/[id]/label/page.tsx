import Link from "next/link";
import { notFound } from "next/navigation";
import { getOrderIdByHash } from "@/lib/queries/admin/order-detail";
import { getOrderLabelData } from "@/lib/queries/admin/order-label";
import { LabelPrintView } from "./label-print-view";

export const dynamic = "force-dynamic";

export default async function OrderLabelPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const orderId = await getOrderIdByHash(id);
  if (!orderId) notFound();

  const data = await getOrderLabelData(orderId);
  if (!data) {
    return (
      <div className="p-8">
        <div className="max-w-md rounded-xl border border-neutral-200 bg-white p-6 text-center">
          <p className="text-sm text-neutral-600">
            Order ini belum punya resi JNE. Buat resi dulu, lalu label bisa dicetak.
          </p>
          <Link
            href={`/admin/orders/${id}`}
            className="mt-4 inline-block text-sm font-medium text-blue-600 hover:underline"
          >
            ← Kembali ke detail pesanan
          </Link>
        </div>
      </div>
    );
  }

  return <LabelPrintView data={data} />;
}
