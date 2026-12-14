import { db } from "@/lib/db";
import { json } from "@/lib/api";
export async function GET() { return json(await db.category.findMany({ orderBy: { sort: "asc" }, include: { _count: { select: { products: true } } } })); }
