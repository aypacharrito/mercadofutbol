import type { MetadataRoute } from "next";
import { catalogProducts, categoryDefinitions } from "@/lib/catalog";
import { collectionDefinitions } from "@/lib/collections";
import { policies } from "@/lib/policies";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = process.env.NEXT_PUBLIC_APP_URL ?? "https://mercadofutbol.shop";
  return [
    "",
    ...categoryDefinitions.map(({ slug }) => `/category/${slug}`),
    ...collectionDefinitions.map(({ slug }) => `/collections/${slug}`),
    ...catalogProducts.map(({ slug }) => `/products/${slug}`),
    ...Object.keys(policies).map((slug) => `/policies/${slug}`),
  ].map((path) => ({ url: `${base}${path}` }));
}
