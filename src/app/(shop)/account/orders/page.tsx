import { db } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";
import { redirect } from "next/navigation";
import OrdersClient from "./OrdersClient";
export const dynamic = "force-dynamic";
export default async function MyOrders() {
  const user = await getSessionUser(); if (!user) redirect("/auth/login?next=/account/orders");
  const orders = await db.order.findMany({ where: { userId: user.id }, orderBy: { createdAt: "desc" }, include: { items: { include: { variant: { include: { product: { select: { slug: true } } } } } }, returnRequest: true } });
  return (<div className="py-10"><h1 className="text-3xl font-black">My orders</h1><OrdersClient orders={orders} /></div>);
}
