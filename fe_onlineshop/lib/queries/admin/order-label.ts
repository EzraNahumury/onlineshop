import { db } from "@/lib/db";
import { RowDataPacket } from "mysql2";
import { getOrderDetail, type AddressSnapshot } from "@/lib/queries/admin/order-detail";
import { getCartWeightGrams } from "@/lib/queries/shipping";
import { gramsToBillableKg } from "@/lib/jne";
import { SHOP_PROFILE } from "@/lib/shop-profile";

export interface LabelItem {
  no: number;
  name: string;
  variant: string | null;
  sku: string | null;
  qty: number;
}

export interface OrderLabelData {
  orderNumber: string;
  resi: string;
  courier: string;
  serviceLabel: string;
  serviceCode: string | null;
  etd: string | null;
  method: "pickup" | "drop_off" | "manual";
  deadline: Date | null;
  createdAt: Date;
  receiver: {
    name: string;
    phone: string | null;
    addressLine: string | null;
    addressDetail: string | null;
    district: string | null;
    city: string | null;
    province: string | null;
    postalCode: string | null;
  };
  sender: {
    name: string;
    phone: string;
    district: string;
    city: string;
  };
  items: LabelItem[];
  totalQty: number;
  weightGrams: number;
  weightKg: number;
  isCod: boolean;
  codAmount: number;
}

interface LabelItemRow extends RowDataPacket {
  product_id: number;
  variant_id: number | null;
  product_name: string;
  variant_name: string | null;
  quantity: number;
  sku: string | null;
}

// Collects everything a JNE shipping label needs for an order. Returns null when
// the order has no JNE shipment with a tracking number yet (nothing to print).
export async function getOrderLabelData(orderId: number): Promise<OrderLabelData | null> {
  const order = await getOrderDetail(orderId);
  if (!order) return null;

  // Latest JNE shipment that actually has a resi.
  const [shipRows] = await db.query<RowDataPacket[]>(
    `SELECT s.tracking_number, s.shipping_method, c.name AS courier_name
       FROM shipments s
       LEFT JOIN couriers c ON c.id = s.courier_id
      WHERE s.order_id = ? AND s.tracking_number IS NOT NULL AND s.tracking_number <> ''
      ORDER BY s.created_at DESC
      LIMIT 1`,
    [orderId]
  );
  const shipment = shipRows[0];
  if (!shipment?.tracking_number) return null;

  const address: AddressSnapshot =
    typeof order.address_snapshot === "string"
      ? safeParse(order.address_snapshot)
      : order.address_snapshot || {};

  const [itemRows] = await db.query<LabelItemRow[]>(
    `SELECT oi.product_id, oi.variant_id, oi.product_name, oi.variant_name, oi.quantity,
            COALESCE(v.sku, p.sku) AS sku
       FROM order_items oi
       LEFT JOIN products p ON p.id = oi.product_id
       LEFT JOIN product_variants v ON v.id = oi.variant_id
      WHERE oi.order_id = ?
      ORDER BY oi.id ASC`,
    [orderId]
  );

  const weightGrams = await getCartWeightGrams(
    itemRows.map((it) => ({
      productId: it.product_id,
      variantId: it.variant_id,
      quantity: it.quantity,
    }))
  );

  const items: LabelItem[] = itemRows.map((it, i) => ({
    no: i + 1,
    name: it.product_name,
    variant: it.variant_name,
    sku: it.sku,
    qty: it.quantity,
  }));

  return {
    orderNumber: order.order_number,
    resi: String(shipment.tracking_number),
    courier: shipment.courier_name || "JNE",
    serviceLabel: order.shipping_service_label || "JNE",
    serviceCode: order.shipping_service_code,
    etd: order.shipping_etd,
    method: (shipment.shipping_method as OrderLabelData["method"]) || "manual",
    deadline: order.shipping_deadline_at,
    createdAt: order.created_at,
    receiver: {
      name: address.receiver_name || order.user_name || "Pelanggan",
      phone: address.phone || order.user_phone || null,
      addressLine: address.address_line || null,
      addressDetail: address.address_detail || null,
      district: address.district || null,
      city: address.city || null,
      province: address.province || null,
      postalCode: address.postal_code || null,
    },
    sender: {
      name: SHOP_PROFILE.name,
      phone: SHOP_PROFILE.phone,
      district: SHOP_PROFILE.district,
      city: SHOP_PROFILE.city,
    },
    items,
    totalQty: items.reduce((s, it) => s + it.qty, 0),
    weightGrams,
    weightKg: gramsToBillableKg(weightGrams),
    isCod: false, // COD belum aktif di toko ini
    codAmount: 0,
  };
}

function safeParse(str: string): AddressSnapshot {
  try {
    return JSON.parse(str);
  } catch {
    return {};
  }
}
