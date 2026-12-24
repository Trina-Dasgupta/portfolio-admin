"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ChevronRight, FileText, Plus, Search } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { api } from "@/lib/api";
import { COLLECTIONS } from "@/lib/collections";

// A search box is only worth the space once the list is longer than a glance
const SEARCH_FROM = 5;

function Thumbnail({ image, wide }) {
  const size = wide ? "h-12 w-20" : "size-12";
  if (!image) {
    return (
      <div className={`${size} flex shrink-0 items-center justify-center rounded-md bg-muted`}>
        <FileText className="size-5 text-muted-foreground" />
      </div>
    );
  }
  return (
    <img
      src={image}
      alt=""
      loading="lazy"
      className={`${size} shrink-0 rounded-md bg-muted ${wide ? "object-cover" : "object-contain"}`}
    />
  );
}

function Row({ href, image, wide, title, subtitle, meta, badges = [] }) {
  return (
    <li>
      <Link
        href={href}
        className="flex items-center gap-4 px-4 py-3 outline-none transition-colors hover:bg-accent/50 focus-visible:bg-accent"
      >
        <Thumbnail image={image} wide={wide} />
        <div className="min-w-0 flex-1">
          <p className="truncate font-medium">{title}</p>
          <p className="truncate text-sm text-muted-foreground">{subtitle}</p>
          <p className="truncate text-xs text-muted-foreground md:hidden">{meta}</p>
        </div>
        <div className="hidden shrink-0 items-center gap-2 md:flex">
          {badges.filter(Boolean).map((badge) => (
            <Badge key={badge} variant="secondary">
              {badge}
            </Badge>
          ))}
          <span className="w-40 truncate text-right text-sm text-muted-foreground">{meta}</span>
        </div>
        <ChevronRight className="size-4 shrink-0 text-muted-foreground" />
      </Link>
    </li>
  );
}

export default function CollectionList({ name }) {
  const { title, singular, endpoint, description, sort, row } = COLLECTIONS[name];
  const [items, setItems] = useState(null);
  const [failed, setFailed] = useState(false);
  const [query, setQuery] = useState("");

  const load = useCallback(async () => {
    setFailed(false);
    try {
      const data = await api(endpoint);
      setItems(sort ? [...data].sort(sort) : data);
    } catch {
      setFailed(true);
    }
  }, [endpoint, sort]);

  useEffect(() => {
    load();
  }, [load]);

  const rows = (items ?? []).map((item) => ({ id: item._id, ...row(item) }));
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const shown = rows.filter(({ title, subtitle, meta, badges = [] }) => {
    const text = [title, subtitle, meta, ...badges].join(" ").toLowerCase();
    return words.every((word) => text.includes(word));
  });
  const addButton = (
    <Button asChild>
      <Link href={`/dashboard/${name}/new`}>
        <Plus /> Add {singular}
      </Link>
    </Button>
  );

  return (
    <div className="mx-auto w-full max-w-5xl space-y-5">
      <PageHeader title={items ? `${title} (${items.length})` : title} description={description}>
        {addButton}
      </PageHeader>

      {rows.length >= SEARCH_FROM && (
        <div className="relative">
          <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={`Search ${title.toLowerCase()}`}
            aria-label={`Search ${title.toLowerCase()}`}
            className="pl-9"
          />
        </div>
      )}

      {failed ? (
        <div className="space-y-3 rounded-lg border border-dashed p-10 text-center">
          <p>Couldn&apos;t load your {title.toLowerCase()}.</p>
          <Button variant="outline" onClick={load}>
            Try again
          </Button>
        </div>
      ) : !items ? (
        <div className="space-y-2" aria-label="Loading">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className="h-18 w-full" />
          ))}
        </div>
      ) : rows.length === 0 ? (
        <div className="space-y-4 rounded-lg border border-dashed p-10 text-center">
          <p>Nothing here yet.</p>
          {addButton}
        </div>
      ) : shown.length === 0 ? (
        <p className="rounded-lg border border-dashed p-10 text-center">No match for &quot;{query}&quot;</p>
      ) : (
        <ul className="divide-y overflow-hidden rounded-lg border bg-card">
          {shown.map(({ id, ...props }) => (
            <Row key={id} href={`/dashboard/${name}/${id}`} {...props} />
          ))}
        </ul>
      )}
    </div>
  );
}
