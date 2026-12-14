import { db } from "@/lib/db";
import { requireRole, audit, json, err } from "@/lib/api";
import { z } from "zod";

export async function GET() {
  await requireRole("finance:view");
  return json(await db.expense.findMany({ orderBy: { createdAt: "desc" }, take: 100 }));
}

export async function POST(req: Request) {
  const user = await requireRole("finance:manage");
  const parsed = z.object({ label: z.string().min(2), amountCents: z.number().int().positive(), category: z.string().optional() }).safeParse(await req.json().catch(() => null));
  if (!parsed.success) return err(parsed.error.issues[0].message, 400);
  const expense = await db.expense.create({ data: parsed.data });
  await audit(user.id, "EXPENSE_CREATED", "Expense", expense.id, `${parsed.data.label} — $${(parsed.data.amountCents / 100).toFixed(2)}`);
  return json(expense, 201);
}
