import ProductForm from "../ProductForm";
import { db } from "@/lib/db";
import { requireAdminPage } from "@/lib/rbac";
export const dynamic = "force-dynamic";
export default async function NewProduct() {
  await requireAdminPage("product:edit");
  const [categories, brands] = await Promise.all([db.category.findMany({ orderBy: { nameEn: "asc" } }), db.brand.findMany({ orderBy: { name: "asc" } })]);
  if (categories.length === 0) return (<div><h1 className="text-3xl font-black">New product</h1><p className="card p-5 mt-6 text-muted">No categories exist yet. Ask an admin to seed categories first, then add products.</p></div>);
  return (<div><h1 className="text-3xl font-black">New product <span className="font-khmer text-xl text-muted">ផលិតផលថ្មី</span></h1><ProductForm categories={categories} brands={brands} /></div>);
}
