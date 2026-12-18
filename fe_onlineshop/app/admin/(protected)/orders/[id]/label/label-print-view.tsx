"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Printer, X } from "lucide-react";
import { Barcode } from "@/components/admin/barcode";
import type { OrderLabelData } from "@/lib/queries/admin/order-label";

function fmtDate(d: Date | string | null): string {
  if (!d) return "-";
  const date = new Date(d);
  if (Number.isNaN(date.getTime())) return "-";
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Jakarta",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(date);
}

function fmtDateTime(d: Date | string | null): string {
  if (!d) return "-";
  const date = new Date(d);
  if (Number.isNaN(date.getTime())) return "-";
  return new Intl.DateTimeFormat("id-ID", {
    timeZone: "Asia/Jakarta",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

function methodLabel(m: OrderLabelData["method"]): string {
  if (m === "pickup") return "PICKUP";
  if (m === "drop_off") return "DROP OFF";
  return "MANUAL";
}

export function LabelPrintView({ data }: { data: OrderLabelData }) {
  const router = useRouter();

  // Open the browser print dialog automatically once the label has painted.
  useEffect(() => {
    const t = setTimeout(() => window.print(), 400);
    return () => clearTimeout(t);
  }, []);

  const service = (data.serviceLabel || "").replace(/^JNE\s*/i, "").trim() || data.serviceCode || "-";
  const addressFull = [data.receiver.addressLine, data.receiver.addressDetail]
    .filter(Boolean)
    .join(", ");
  const regionLine = [data.receiver.province, data.receiver.postalCode].filter(Boolean).join(", ");

  return (
    <div className="fixed inset-0 z-50 overflow-auto bg-neutral-200">
      <style>{`
        @media print {
          @page { size: 100mm 150mm; margin: 0; }
          html, body { margin: 0 !important; padding: 0 !important; background: #fff !important; }
          body * { visibility: hidden !important; }
          #resi-label, #resi-label * { visibility: visible !important; }
          #resi-label {
            position: absolute !important;
            left: 0 !important; top: 0 !important;
            margin: 0 !important; box-shadow: none !important;
          }
          .no-print { display: none !important; }
        }
      `}</style>

      {/* Toolbar (screen only) */}
      <div className="no-print sticky top-0 flex items-center justify-between gap-3 bg-neutral-900 px-4 py-3 text-white">
        <div className="text-sm">
          Label Resi · <span className="font-mono">{data.resi}</span>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-md bg-white px-3 py-1.5 text-sm font-medium text-black hover:bg-neutral-100"
          >
            <Printer className="h-4 w-4" /> Cetak
          </button>
          <button
            onClick={() => router.back()}
            className="inline-flex items-center gap-1.5 rounded-md border border-white/30 px-3 py-1.5 text-sm hover:bg-white/10"
          >
            <X className="h-4 w-4" /> Tutup
          </button>
        </div>
      </div>

      {/* Label — sized to a 100x150mm thermal sheet */}
      <div className="flex justify-center p-4 print:p-0">
        <div
          id="resi-label"
          className="bg-white text-black"
          style={{
            width: "100mm",
            minHeight: "150mm",
            padding: "3mm",
            fontFamily: "Arial, Helvetica, sans-serif",
            fontSize: "9pt",
            lineHeight: 1.25,
            boxShadow: "0 1px 8px rgba(0,0,0,.25)",
          }}
        >
          <div style={{ border: "1.5px solid #000" }}>
            {/* Header: courier / service / method */}
            <div style={{ display: "flex", alignItems: "stretch", borderBottom: "1.5px solid #000" }}>
              <div style={{ padding: "2mm 2.5mm", fontWeight: 800, fontSize: "20pt", letterSpacing: "-0.5px" }}>
                {data.courier}
              </div>
              <div
                style={{
                  flex: 1,
                  textAlign: "center",
                  fontWeight: 800,
                  fontSize: "18pt",
                  alignSelf: "center",
                  borderLeft: "1.5px solid #000",
                  borderRight: "1.5px solid #000",
                  padding: "1mm",
                }}
              >
                {service}
              </div>
              <div style={{ padding: "2mm 2.5mm", fontWeight: 700, fontSize: "9pt", alignSelf: "center", textAlign: "right" }}>
                {methodLabel(data.method)}
                {data.etd ? <div style={{ fontWeight: 400, fontSize: "7pt" }}>{data.etd}</div> : null}
              </div>
            </div>

            {/* Barcode + resi */}
            <div style={{ padding: "2mm 2.5mm 1mm", borderBottom: "1.5px solid #000" }}>
              <Barcode value={data.resi} height={54} moduleWidth={2} />
              <div style={{ textAlign: "center", fontFamily: "monospace", fontWeight: 700, fontSize: "12pt", letterSpacing: "1px", marginTop: "0.5mm" }}>
                {data.resi}
              </div>
            </div>

            {/* Penerima / Pengirim */}
            <div style={{ display: "flex", borderBottom: "1.5px solid #000" }}>
              <div style={{ flex: 1, padding: "2mm 2.5mm" }}>
                <div style={{ fontSize: "7pt", color: "#333" }}>Penerima</div>
                <div style={{ fontWeight: 800, fontSize: "11pt" }}>{data.receiver.name}</div>
                {data.receiver.phone ? <div style={{ fontSize: "8pt" }}>{data.receiver.phone}</div> : null}
              </div>
              <div style={{ width: "38mm", padding: "2mm 2.5mm", borderLeft: "1.5px solid #000" }}>
                <div style={{ fontSize: "7pt", color: "#333" }}>Pengirim</div>
                <div style={{ fontWeight: 800, fontSize: "10pt" }}>{data.sender.name}</div>
                {data.sender.phone ? <div style={{ fontSize: "8pt" }}>{data.sender.phone}</div> : null}
              </div>
            </div>

            {/* Alamat penerima */}
            <div style={{ padding: "2mm 2.5mm", borderBottom: "1.5px solid #000", fontSize: "8.5pt" }}>
              {addressFull || "-"}
              {regionLine ? <div>{regionLine}</div> : null}
            </div>

            {/* Kota / Kecamatan */}
            <div style={{ display: "flex", borderBottom: "1.5px solid #000" }}>
              <div style={{ flex: 1, padding: "1.5mm 2.5mm", fontWeight: 800, fontSize: "10pt", borderRight: "1.5px solid #000", textAlign: "center" }}>
                {(data.receiver.city || "-").toUpperCase()}
              </div>
              <div style={{ flex: 1, padding: "1.5mm 2.5mm", fontWeight: 800, fontSize: "10pt", textAlign: "center" }}>
                {(data.receiver.district || "-").toUpperCase()}
              </div>
            </div>

            {/* Pembayaran */}
            <div style={{ display: "flex", alignItems: "center", borderBottom: "1.5px solid #000" }}>
              <div style={{ padding: "1.5mm 2.5mm", fontWeight: 800, fontSize: "10pt", borderRight: "1.5px solid #000", minWidth: "28mm", textAlign: "center" }}>
                {data.isCod ? "COD" : "NON-COD"}
              </div>
              <div style={{ flex: 1, padding: "1.5mm 2.5mm", fontSize: "7.5pt", fontStyle: "italic" }}>
                {data.isCod
                  ? "Tagih ongkir + nilai barang ke penerima"
                  : "Lunas — penerima tidak perlu membayar apa pun ke kurir"}
              </div>
            </div>

            {/* Berat / No Pesanan / Batas kirim */}
            <div style={{ display: "flex", borderBottom: "1.5px solid #000", fontSize: "8.5pt" }}>
              <div style={{ flex: 1, padding: "1.5mm 2.5mm", borderRight: "1.5px solid #000" }}>
                <span style={{ fontWeight: 700 }}>Berat:</span> {data.weightGrams > 0 ? `${data.weightGrams} gr` : `${data.weightKg} kg`}
                <div>
                  <span style={{ fontWeight: 700 }}>Batas Kirim:</span> {fmtDate(data.deadline)}
                </div>
              </div>
              <div style={{ flex: 1, padding: "1.5mm 2.5mm" }}>
                <span style={{ fontWeight: 700 }}>No. Pesanan:</span>
                <div style={{ fontFamily: "monospace", fontWeight: 700 }}>{data.orderNumber}</div>
              </div>
            </div>

            {/* Tabel item */}
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "8pt" }}>
              <thead>
                <tr style={{ borderBottom: "1px solid #000" }}>
                  <th style={thCell(true, "6mm")}>No</th>
                  <th style={thCell(true)}>Nama Produk</th>
                  <th style={thCell(true, "16mm")}>Varian</th>
                  <th style={thCell(true, "18mm")}>SKU</th>
                  <th style={thCell(false, "8mm")}>Qty</th>
                </tr>
              </thead>
              <tbody>
                {data.items.map((it) => (
                  <tr key={it.no} style={{ borderBottom: "1px dashed #999", verticalAlign: "top" }}>
                    <td style={tdCell(true)}>{it.no}</td>
                    <td style={tdCell(true)}>{it.name}</td>
                    <td style={tdCell(true)}>{it.variant || "-"}</td>
                    <td style={{ ...tdCell(true), fontFamily: "monospace" }}>{it.sku || "-"}</td>
                    <td style={{ ...tdCell(false), textAlign: "center", fontWeight: 700 }}>{it.qty}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Footer */}
            <div style={{ borderTop: "1.5px solid #000", padding: "1.5mm 2.5mm", display: "flex", justifyContent: "space-between", fontSize: "7pt", color: "#333" }}>
              <span style={{ fontFamily: "monospace" }}>No. Pesanan: {data.orderNumber}</span>
              <span>{fmtDateTime(new Date())}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function thCell(border: boolean, width?: string): React.CSSProperties {
  return {
    textAlign: "left",
    padding: "1mm 1.5mm",
    fontWeight: 700,
    borderRight: border ? "1px solid #000" : undefined,
    width,
  };
}

function tdCell(border: boolean): React.CSSProperties {
  return {
    padding: "1mm 1.5mm",
    borderRight: border ? "1px dashed #999" : undefined,
  };
}
