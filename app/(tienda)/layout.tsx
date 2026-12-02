import { SiteFooter } from "@/components/shop/site-footer";
import { SiteHeader } from "@/components/shop/site-header";
import { getCatalog } from "@/lib/catalog";

export const revalidate = 60;

export default async function ShopLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { categories } = await getCatalog();

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <SiteHeader categories={categories} />
      <main className="flex-1">{children}</main>
      <SiteFooter />
    </div>
  );
}
