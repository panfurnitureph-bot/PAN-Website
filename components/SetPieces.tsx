"use client";

// SET PIECES (Joe 2026-11-30, "binuo lang nila pero pwede bilhin per parts"): a Dining Set is a
// table plus chairs that are also sold on their own. The set keeps its OWN price ("wag gamitin ung
// pieces price kase dining set nga"): the set page lists what it includes, and below it each piece
// with its own price, link and Add button. A piece's page links back to the set.
//
// The pieces are resolved on the SERVER (app/products/[slug]/page.tsx, after the store content is
// primed) and passed in as plain data: on the client the product list is only the bundled JSON, so
// looking the SKUs up here found nothing and the section never showed.

import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import { formatPrice, type Product } from "@/lib/products";
import { useStore } from "@/components/store";
import { readyCartLine } from "@/lib/ready-cart";
import { toast } from "@/components/Toast";

export type SetPiece = { qty: number; product: Product };
export type SetRef = { slug: string; name: string; image: string | null; price: number };

const priceOf = (p: Product) => {
  const r = Number((p as unknown as { mtoReadyPrice?: number }).mtoReadyPrice ?? 0);
  return r > 0 ? r : p.price;
};

// Compact "This set includes" list beside the set's price.
export function SetIncludes({ pieces }: { pieces: SetPiece[] }) {
  if (!pieces.length) return null;
  return (
    <div className="mt-4 rounded-2xl bg-white p-4 shadow-[0_0_0_1px_#E4DACA]">
      <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#B08A3E]">This set includes</p>
      <ul className="mt-3 grid gap-2.5">
        {pieces.map(({ qty, product: p }) => (
          <li key={p.slug}>
            {/* BUONG HILERA AY LINK (Joe 2026-11-30): pindot kahit saan = page ng piraso */}
            <Link href={`/products/${p.slug}`} className="group -mx-2 flex items-center gap-3 rounded-xl px-2 py-1.5 transition hover:bg-[#F7F1E6]">
              <span className="relative block h-11 w-11 shrink-0 overflow-hidden rounded-lg pf-stage shadow-[0_0_0_1px_#E4DACA]">
                {p.images[0] && <Image src={p.images[0]} alt="" fill sizes="44px" className="object-contain p-1 mix-blend-multiply" />}
              </span>
              <span className="min-w-0 flex-1 text-[14px] text-ink">
                <b className="tabular-nums">{qty} ×</b> <span className="group-hover:underline">{p.name}</span>
              </span>
              <span className="text-[11px] uppercase tracking-[0.1em] text-stone">{p.categoryTitle ?? ""}</span>
              <span aria-hidden className="text-stone transition group-hover:translate-x-0.5 group-hover:text-[#B08A3E]">→</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

// Below the gallery: buy any piece on its own.
export function SetPieces({ pieces }: { pieces: SetPiece[] }) {
  const { addToCart } = useStore();
  const [added, setAdded] = useState<string | null>(null);
  if (!pieces.length) return null;

  function add(p: Product) {
    const line = readyCartLine(p, "");
    addToCart(p.slug, line.key, 1, line.unitPrice, { baseLabel: line.baseLabel, basePrice: line.unitPrice, image: p.images[0], addOns: line.addOns });
    setAdded(p.slug);
    toast(`${p.name} added to cart`);
    setTimeout(() => setAdded(null), 1600);
  }

  return (
    <section aria-labelledby="set-pieces" className="mt-10 rounded-[22px] bg-white p-5 shadow-[0_0_0_1px_#E4DACA] sm:p-6">
      <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#B08A3E]">Sold separately too</p>
      <h2 id="set-pieces" className="mt-1 font-cormorant text-xl text-ink">Buy a piece of this set on its own</h2>
      <ul className="mt-5 grid gap-4 sm:grid-cols-2">
        {pieces.map(({ product: p }) => (
          <li key={p.slug} className="grid grid-cols-[72px_1fr_auto] items-center gap-4 rounded-2xl p-2 shadow-[0_0_0_1px_#EFE7DA]">
            <Link href={`/products/${p.slug}`} className="relative block h-[72px] w-[72px] overflow-hidden rounded-xl pf-stage">
              {p.images[0] && <Image src={p.images[0]} alt={p.name} fill sizes="72px" className="object-contain p-1.5 mix-blend-multiply" />}
            </Link>
            <div className="min-w-0">
              <Link href={`/products/${p.slug}`} className="block truncate font-medium text-ink hover:underline">{p.name}</Link>
              <p className="text-[13px] tabular-nums text-stone">{formatPrice(priceOf(p))} each</p>
            </div>
            <button
              type="button"
              onClick={() => add(p)}
              className="rounded-full border border-[#3E3220] px-4 py-2 text-xs font-semibold text-[#3E3220] transition hover:bg-[#3E3220] hover:text-white"
            >
              {added === p.slug ? "Added" : "Add"}
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}

// On a table or chair page: the sets this piece belongs to.
export function PartOfSets({ sets }: { sets: SetRef[] }) {
  if (!sets.length) return null;
  return (
    <div className="mt-6 grid gap-2">
      {sets.map((s) => (
        <Link key={s.slug} href={`/products/${s.slug}`} className="flex items-center gap-3 rounded-2xl bg-white p-3 shadow-[0_0_0_1px_#E4DACA] transition hover:shadow-[0_0_0_1.5px_#B08A3E]">
          <span className="relative block h-12 w-12 shrink-0 overflow-hidden rounded-lg pf-stage">
            {s.image && <Image src={s.image} alt="" fill sizes="48px" className="object-contain p-1 mix-blend-multiply" />}
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#B08A3E]">Part of a set</span>
            <span className="block truncate text-sm font-medium text-ink">{s.name}{s.price > 0 ? ` · ${formatPrice(s.price)}` : ""}</span>
          </span>
          <span aria-hidden className="text-stone">→</span>
        </Link>
      ))}
    </div>
  );
}
