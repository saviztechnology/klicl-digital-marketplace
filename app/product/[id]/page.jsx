import { notFound } from "next/navigation";
import { products } from "../../data/products";
import ProductDetailsClient from "../../components/ProductDetailsClient";

export default async function ProductPage({ params }) {
  const { id } = await params;

  const product = products.find(
    (item) => item.id === id
  );

  if (!product) {
    notFound();
  }

  const categorySlug = product.category
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

  const productWithCategory = {
    ...product,
    categorySlug,
  };

  return (
    <ProductDetailsClient product={productWithCategory} />
  );
}