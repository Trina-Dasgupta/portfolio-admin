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
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const QUESTIONS_URL = `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/admin/questions`;

const request = async (url, options) => {
  const res = await fetch(url, { credentials: "include", ...options });
  const json = await res.json();
  if (!res.ok || !json.success) throw new Error(json.message);
  return json.data;
};

const details = ({ createdAt, totalMs, cost }) =>
  [
    new Date(createdAt).toLocaleString(),
    totalMs !== null && `${(totalMs / 1000).toFixed(1)} s`,
    cost !== null && `$${cost.toFixed(5)}`,
  ]
    .filter(Boolean)
    .join(" · ");

function QuestionCard({ item, onDelete }) {
  const [deleting, setDeleting] = useState(false);
  const answered = item.status === "answered";

  const handleDelete = async () => {
    setDeleting(true);
    await onDelete(item._id);
    setDeleting(false);
  };

  return (
    <Card className="gap-3">
      <CardHeader className="flex items-start justify-between gap-3">
        <div className="min-w-0 space-y-1">
          <CardTitle className="text-base leading-snug break-words">{item.question}</CardTitle>
          <p className="text-xs text-muted-foreground">{details(item)}</p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          {!answered && <Badge variant="destructive">No full answer</Badge>}
          {answered && item.sources.length === 0 && <Badge variant="outline">No source</Badge>}
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="ghost" size="icon" aria-label="Delete this question" disabled={deleting}>
                {deleting ? <Loader2 className="animate-spin" /> : <Trash2 />}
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
      </CardHeader>
      {(item.answer || item.sources.length > 0) && (
        <CardContent className="space-y-3 text-sm">
          {item.answer && <p className="whitespace-pre-wrap break-words">{item.answer}</p>}
          {item.sources.length > 0 && (
            <p className="text-xs text-muted-foreground">Sources: {item.sources.join(", ")}</p>
          )}
        </CardContent>
      )}
    </Card>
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
      const next = await request(`${QUESTIONS_URL}?page=${page}`);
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
      await request(`${QUESTIONS_URL}/${id}`, { method: "DELETE" });
      toast.success("Question deleted");
      await load();
    } catch (error) {
      toast.error(error.message || "Couldn't delete the question");
    }
  };

  return (
    <div className="min-h-screen bg-background p-6 max-[800px]:p-2">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-3xl font-bold">Questions</h1>
            <p className="mt-1">
              What visitors asked the assistant on your site
              {data && `, ${data.total} in total`}
            </p>
          </div>
          <Button variant="outline" onClick={load} disabled={loading}>
            <RefreshCw className={loading ? "animate-spin" : ""} /> Refresh
          </Button>
        </div>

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

        <div className="space-y-3">
          {data?.questions.map((item) => (
            <QuestionCard key={item._id} item={item} onDelete={handleDelete} />
          ))}
        </div>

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
    </div>
  );
}
