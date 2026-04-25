import type { Metadata } from "next";
import { ProductsManagement } from "@/components/settings/products/ProductsManagement";

export const metadata: Metadata = {
  title: "Products · Settings",
  description: "Products overview",
};

export default function SettingsProductsPage() {
  return <ProductsManagement />;
}
