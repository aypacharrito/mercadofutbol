"use client";

import { useDeferredValue, useMemo, useState } from "react";
import { ProductCard } from "@/components/product-card";
import { searchable } from "@/lib/search";
import type { Product } from "@/lib/catalog";

type SortMode = "featured" | "az" | "brand";

export function CatalogBrowser({ products }: { products: Product[] }) {
  const [query, setQuery] = useState("");
  const [brand, setBrand] = useState("All");
  const [sort, setSort] = useState<SortMode>("featured");
  // The control answers at once; the grid catches up right behind it.
  const shownQuery = useDeferredValue(query);
  const shownBrand = useDeferredValue(brand);
  const shownSort = useDeferredValue(sort);

  const brands = useMemo(() => {
    const available = new Set(products.map((product) => product.brand));
    const preferred = ["adidas", "Nike", "PUMA"];
    return ["All", ...preferred.filter((item) => available.has(item)), ...[...available].filter((item) => !preferred.includes(item)).sort()];
  }, [products]);

  const sortedProducts = useMemo(() => {
    return [...products].sort((a, b) => {
      if (shownSort === "az") return a.club.localeCompare(b.club);
      if (shownSort === "brand") return a.brand.localeCompare(b.brand) || a.club.localeCompare(b.club);
      return Number(Boolean(b.featured)) - Number(Boolean(a.featured)) || a.club.localeCompare(b.club);
    });
  }, [products, shownSort]);

  const visibleProducts = useMemo(() => {
    const term = searchable(shownQuery);
    if (!term && shownBrand === "All") return sortedProducts;

    return sortedProducts.filter((product) => {
      const matchesBrand = shownBrand === "All" || product.brand === shownBrand;
      return matchesBrand && (!term || searchable(`${product.club} ${product.league} ${product.brand}`).includes(term));
    });
  }, [sortedProducts, shownBrand, shownQuery]);

  const productGrid = useMemo(() => {
    const firstPhoto = visibleProducts.findIndex((product) => Boolean(product.image));
    return (
      <div className="product-grid">
        {visibleProducts.map((product, index) => <ProductCard product={product} priority={index === 0 && firstPhoto === 0 || index === 1 && firstPhoto === 1} key={product.id} />)}
      </div>
    );
  }, [visibleProducts]);

  return (
    <>
      <div className="catalog-controls">
        <div className="catalog-search">
          <label htmlFor="collection-search">Find your team</label>
          <input id="collection-search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search team or country" />
        </div>
        <div className="brand-filter" aria-label="Filter by brand">
          {brands.map((item) => (
            <button className={brand === item ? "selected" : ""} type="button" aria-pressed={brand === item} onClick={() => setBrand(item)} key={item}>{item}</button>
          ))}
        </div>
        <label className="catalog-sort">
          Sort
          <select value={sort} onChange={(event) => setSort(event.target.value as SortMode)}>
            <option value="featured">Featured</option>
            <option value="az">Team A–Z</option>
            <option value="brand">Brand</option>
          </select>
        </label>
      </div>
      <div className="listing-tools"><span>{visibleProducts.length} {visibleProducts.length === 1 ? "team" : "teams"}</span><span>Home + Away grouped together</span></div>
      {visibleProducts.length ? productGrid : <div className="no-results"><h2>No teams found.</h2><p>Try a different team or brand.</p></div>}
    </>
  );
}
