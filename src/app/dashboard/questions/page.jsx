"use client";

import { useCallback, useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Loader2, RefreshCw, Trash2 } from "lucide-react";
import { toast } from "sonner";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import PageHeader from "@/components/PageHeader";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";

const details = ({ createdAt, totalMs, cost }) =>
  [
    new Date(createdAt).toLocaleString(),
    totalMs !== null && `${(totalMs / 1000).toFixed(1)} s`,
    cost !== null && `$${cost.toFixed(5)}`,
  ]
    .filter(Boolean)
    .join(" · ");

function QuestionRow({ item, onDelete }) {
  const [deleting, setDeleting] = useState(false);
  const answered = item.status === "answered";

  const handleDelete = async () => {
    setDeleting(true);
    await onDelete(item._id);
    setDeleting(false);
  };

  return (
    <li>
      <details className="group">
        <summary className="flex cursor-pointer list-none items-center gap-3 px-4 py-3 outline-none transition-colors hover:bg-accent/50 focus-visible:bg-accent [&::-webkit-details-marker]:hidden">
          <ChevronRight className="size-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-90" />
          <div className="min-w-0 flex-1">
            <p className="truncate font-medium group-open:whitespace-normal group-open:break-words">
              {item.question}
            </p>
            <p className="text-xs text-muted-foreground">{details(item)}</p>
          </div>
          {!answered && <Badge variant="destructive">No full answer</Badge>}
          {answered && item.sources.length === 0 && <Badge variant="outline">No source</Badge>}
        </summary>
        <div className="space-y-3 px-4 pb-4 pl-11 text-sm">
          <p className="whitespace-pre-wrap break-words">{item.answer || "The visitor got no answer."}</p>
          {item.sources.length > 0 && (
            <p className="text-xs text-muted-foreground">Sources: {item.sources.join(", ")}</p>
          )}
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="outline" size="sm" disabled={deleting}>
                {deleting ? <Loader2 className="animate-spin" /> : <Trash2 />} Delete
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Delete this question?</AlertDialogTitle>
                <AlertDialogDescription>
                  The question and its answer are deleted for good.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction onClick={handleDelete}>Delete</AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </details>
    </li>
  );
}

export default function QuestionsPage() {
  const [page, setPage] = useState(1);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const next = await api(`/questions?page=${page}`);
      setData(next);
      setFailed(false);
      // Deleting the last question of a page leaves that page empty
      if (page > next.pages) setPage(next.pages);
    } catch (error) {
      setFailed(true);
      toast.error(error.message || "Couldn't load the questions");
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => {
    load();
  }, [load]);

  const handleDelete = async (id) => {
    try {
      await api(`/questions/${id}`, { method: "DELETE" });
      toast.success("Question deleted");
      await load();
    } catch (error) {
      toast.error(error.message || "Couldn't delete the question");
    }
  };

  return (
    <div className="mx-auto w-full max-w-5xl space-y-5">
      <PageHeader
        title={data ? `Questions (${data.total})` : "Questions"}
        description="What visitors asked the assistant on your site. Click one to read the answer."
      >
        <Button variant="outline" onClick={load} disabled={loading}>
          <RefreshCw className={loading ? "animate-spin" : ""} /> Refresh
        </Button>
      </PageHeader>

      {!data && !failed && (
        <div className="flex justify-center p-12">
          <Loader2 className="size-8 animate-spin text-primary" />
        </div>
      )}
      {!data && failed && <p className="text-center">Couldn&apos;t load the questions. Try Refresh.</p>}
      {data?.total === 0 && (
        <div className="rounded-lg border-2 border-dashed p-12 text-center">
          <h2 className="mb-2 text-lg font-semibold">No questions yet</h2>
          <p>Questions appear here as soon as visitors ask them.</p>
        </div>
      )}

      {data?.total > 0 && (
        <ul className="divide-y overflow-hidden rounded-lg border bg-card">
          {data.questions.map((item) => (
            <QuestionRow key={item._id} item={item} onDelete={handleDelete} />
          ))}
        </ul>
      )}

      {data?.pages > 1 && (
        <div className="flex items-center justify-center gap-4 text-sm">
          <Button variant="outline" size="sm" disabled={loading || page === 1} onClick={() => setPage(page - 1)}>
            <ChevronLeft /> Newer
          </Button>
          Page {page} of {data.pages}
          <Button variant="outline" size="sm" disabled={loading || page === data.pages} onClick={() => setPage(page + 1)}>
            Older <ChevronRight />
          </Button>
        </div>
      )}
    </div>
  );
}
