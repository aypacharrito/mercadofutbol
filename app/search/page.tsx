import { CatalogBrowser } from "@/components/catalog-browser";
import { catalogProducts } from "@/lib/catalog";
import { searchable } from "@/lib/search";

type Props = { searchParams: Promise<{ q?: string }> };

export default async function SearchPage({ searchParams }: Props) {
  const { q = "" } = await searchParams;
  const term = searchable(q);
  const results = term
    ? catalogProducts.filter((product) => searchable(`${product.club} ${product.name} ${product.league} ${product.brand} ${product.season}`).includes(term))
    : catalogProducts;
  return (
    <main className="listing-page">
      <section className="listing-hero"><p className="eyebrow">SEARCH</p><h1>{term ? `Results for “${q}”` : "All Jerseys"}</h1><p>{results.length} matching teams</p></section>
      <section className="section-shell">
        {results.length ? <CatalogBrowser products={results} /> : <div className="no-results"><h2>No jerseys found.</h2><p>Try a team, country, league, brand, or season.</p></div>}
      </section>
    </main>
  );
}
