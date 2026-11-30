"use client";

// SET PIECES (Joe 2026-11-30, "binuo lang nila pero pwede bilhin per parts"): a Dining Set is a
// table plus chairs that are also sold on their own. On the set's page every piece is listed with
// its photo, price, link and its own Add button; on a piece's page a card links back to the set.
// The pieces come from the IMS (product.set_items → listing data.setItems).

import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import { products, formatPrice, type Product } from "@/lib/products";
import { useStore } from "@/components/store";
import { readyCartLine } from "@/lib/ready-cart";
import { toast } from "@/components/Toast";

type SetItem = { sku: string; qty: number };
const itemsOf = (p: Product): SetItem[] => {
  const raw = (p as unknown as { setItems?: unknown }).setItems;
  return Array.isArray(raw) ? (raw as SetItem[]).filter((x) => x?.sku) : [];
};
const priceOf = (p: Product) => {
  const r = Number((p as unknown as { mtoReadyPrice?: number }).mtoReadyPrice ?? 0);
  return r > 0 ? r : p.price;
};

export function SetPieces({ product }: { product: Product }) {
  const { addToCart } = useStore();
  const [added, setAdded] = useState<string | null>(null);
  const pieces = itemsOf(product)
    .map((it) => ({ it, p: products.find((x) => x.sku === it.sku) }))
    .filter((x): x is { it: SetItem; p: Product } => !!x.p);
  if (!pieces.length) return null;
  const total = pieces.reduce((s, x) => s + priceOf(x.p) * x.it.qty, 0);
  const setPrice = priceOf(product);
  const saving = total - setPrice;

  function add(p: Product, qty: number) {
    const line = readyCartLine(p, "");
    addToCart(p.slug, line.key, qty, line.unitPrice, { baseLabel: line.baseLabel, basePrice: line.unitPrice, image: p.images[0], addOns: line.addOns });
    setAdded(p.slug);
    toast(`${qty} × ${p.name} added to cart`);
    setTimeout(() => setAdded(null), 1600);
  }
  // BUONG SET, ISA-ISANG LINYA (Joe 2026-11-30): bawat piraso ay sariling linya sa cart at sa order,
  // para malinaw sa workshop at delivery kung ano ang gagawin at ihahatid.
  function addAll() {
    for (const { it, p } of pieces) {
      const line = readyCartLine(p, "");
      addToCart(p.slug, line.key, it.qty, line.unitPrice, { baseLabel: line.baseLabel, basePrice: line.unitPrice, image: p.images[0], addOns: line.addOns });
    }
    setAdded("__all");
    toast(`${product.name}: ${pieces.length} pieces added to cart`);
    setTimeout(() => setAdded(null), 1600);
  }

  return (
    <section aria-labelledby="set-pieces" className="mt-10 rounded-[22px] bg-white p-5 shadow-[0_0_0_1px_#E4DACA] sm:p-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#B08A3E]">What&apos;s in this set</p>
          <h2 id="set-pieces" className="mt-1 font-cormorant text-xl text-ink">Or buy the pieces individually</h2>
        </div>
        {saving > 0 && <span className="rounded-full bg-[#F3E9D2] px-3 py-1 text-xs font-semibold text-[#3E3220]">Set saves {formatPrice(saving)}</span>}
      </div>
      <ul className="mt-5 divide-y divide-[#EFE7DA]">
        {pieces.map(({ it, p }) => (
          <li key={it.sku} className="grid grid-cols-[64px_1fr_auto] items-center gap-4 py-3">
            <Link href={`/products/${p.slug}`} className="relative block h-16 w-16 overflow-hidden rounded-xl pf-stage shadow-[0_0_0_1px_#E4DACA]">
              {p.images[0] && <Image src={p.images[0]} alt={p.name} fill sizes="64px" className="object-contain p-1.5 mix-blend-multiply" />}
            </Link>
            <div className="min-w-0">
              <Link href={`/products/${p.slug}`} className="block truncate font-medium text-ink hover:underline">{p.name}</Link>
              <p className="text-[13px] text-stone">
                {it.qty > 1 ? `${it.qty} × ${formatPrice(priceOf(p))}` : formatPrice(priceOf(p))}
                <span className="ml-2 text-[11px] uppercase tracking-[0.1em]">{p.categoryTitle ?? ""}</span>
              </p>
            </div>
            <button
              type="button"
              onClick={() => add(p, it.qty)}
              className="rounded-full border border-[#3E3220] px-4 py-2 text-xs font-semibold text-[#3E3220] transition hover:bg-[#3E3220] hover:text-white"
            >
              {added === p.slug ? "Added" : it.qty > 1 ? `Add ${it.qty}` : "Add"}
            </button>
          </li>
        ))}
      </ul>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#EFE7DA] pt-3 text-[13px] text-stone">
        <span>All pieces <b className="tabular-nums text-ink">{formatPrice(total)}</b></span>
        <button type="button" onClick={addAll} className="rounded-full bg-[#3E3220] px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-[#2A2116]">
          {added === "__all" ? "Added to cart" : "Add all pieces to cart"}
        </button>
      </div>
    </section>
  );
}

// On a table or chair page: the sets this piece belongs to.
export function PartOfSets({ product }: { product: Product }) {
  if (!product.sku) return null;
  const sets = products.filter((s) => itemsOf(s).some((it) => it.sku === product.sku));
  if (!sets.length) return null;
  return (
    <div className="mt-6 grid gap-2">
      {sets.map((s) => (
        <Link key={s.slug} href={`/products/${s.slug}`} className="flex items-center gap-3 rounded-2xl bg-white p-3 shadow-[0_0_0_1px_#E4DACA] transition hover:shadow-[0_0_0_1.5px_#B08A3E]">
          <span className="relative block h-12 w-12 shrink-0 overflow-hidden rounded-lg pf-stage">
            {s.images[0] && <Image src={s.images[0]} alt="" fill sizes="48px" className="object-contain p-1 mix-blend-multiply" />}
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#B08A3E]">Part of a set</span>
            <span className="block truncate text-sm font-medium text-ink">{s.name} · {formatPrice(priceOf(s))}</span>
          </span>
          <span aria-hidden className="text-stone">→</span>
        </Link>
      ))}
    </div>
  );
}
