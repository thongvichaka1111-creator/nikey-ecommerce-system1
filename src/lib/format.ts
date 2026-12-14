export const orderCode = () => `NK-${new Date().getFullYear()}-${String(Math.floor(Math.random() * 900000) + 100000)}`;
export const slugify = (s: string) => s.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
