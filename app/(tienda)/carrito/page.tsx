import type { Metadata } from "next";

import { CartPage as CartPageView } from "@/components/cart/cart-page";
import { getSession } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Carrito de compras",
  description:
    "Revisa tus productos, elige la forma de entrega y confirma tu pedido en Farmacia San Melvin.",
};

export default async function CartPage() {
  const user = await getSession();

  return <CartPageView user={user} />;
}
