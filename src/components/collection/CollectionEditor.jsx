"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ExternalLink, Loader2 } from "lucide-react";
import { toast } from "sonner";
import DeleteButton from "@/components/DeleteButton";
import Editor from "@/components/editor/Editor";
import PageHeader from "@/components/PageHeader";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";
import { COLLECTIONS } from "@/lib/collections";

export default function CollectionEditor({ name, id }) {
  const { title, singular, endpoint, row, siteLink, slug, tabs } = COLLECTIONS[name];
  const router = useRouter();
  const isNew = id === "new";
  const listPath = `/dashboard/${name}`;
  // undefined while loading, null when there is no such item
  const [item, setItem] = useState(isNew ? {} : undefined);

  useEffect(() => {
    if (isNew) return;
    api(endpoint)
      .then((items) => setItem(items.find((entry) => entry._id === id) ?? null))
      .catch(() => setItem(null));
  }, [endpoint, id, isNew]);

  const save = async (changes) => {
    if (isNew) {
      await api(endpoint, { method: "POST", body: changes });
      toast.success(`${singular[0].toUpperCase()}${singular.slice(1)} added`);
      router.push(listPath);
      return;
    }
    await api(`${endpoint}/${id}`, { method: "PATCH", body: changes });
    setItem((current) => ({ ...current, ...changes }));
    toast.success("Saved. It can take a minute to show on your site.");
  };

  const remove = async () => {
    await api(`${endpoint}/${id}`, { method: "DELETE" });
    toast.success(`${singular[0].toUpperCase()}${singular.slice(1)} deleted`);
    router.push(listPath);
  };

  return (
    <div className="mx-auto w-full max-w-4xl space-y-5">
      <Link
        href={listPath}
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" /> {title}
      </Link>

      {item === undefined ? (
        <div className="flex justify-center p-16">
          <Loader2 className="size-8 animate-spin text-primary" />
        </div>
      ) : item === null ? (
        <p className="rounded-lg border border-dashed p-10 text-center">
          Couldn&apos;t open this {singular}. Go back to the list and try again.
        </p>
      ) : (
        <>
          <PageHeader title={isNew ? `Add ${singular}` : row(item).title}>
            {!isNew && (
              <>
                <Button variant="outline" size="sm" asChild>
                  <a href={siteLink(item)} target="_blank" rel="noopener noreferrer">
                    <ExternalLink /> View on site
                  </a>
                </Button>
                <DeleteButton
                  title={`Delete this ${singular}?`}
                  description={`"${row(item).title}" is removed from your site for good. This can't be undone.`}
                  onDelete={remove}
                />
              </>
            )}
          </PageHeader>
          <Editor tabs={tabs} item={item} isNew={isNew} slug={isNew ? slug : undefined} onSave={save} />
        </>
      )}
    </div>
  );
}
