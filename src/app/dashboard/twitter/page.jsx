"use client";

import { ExternalLink, Loader2, Save, X } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useTwitter } from "@/hooks/useTwitter";

export default function TwitterPage() {
  const {
    loading,
    saving,
    twitterIds,
    tweetId,
    setTweetId,
    handleAddTweet,
    handleRemoveTweet,
    handleSubmit,
    hasChanges,
  } = useTwitter();

  if (loading) {
    return (
      <div className="flex justify-center p-16">
        <Loader2 className="size-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-4xl space-y-5">
      <PageHeader
        title={`Tweets (${twitterIds.length}/6)`}
        description="Adding a seventh tweet drops the oldest one"
      />

      <div className="flex gap-2">
        <Input
          value={tweetId}
          onChange={(e) => setTweetId(e.target.value)}
          placeholder="Tweet ID: the number at the end of its link"
          aria-label="Tweet ID"
          onKeyDown={(e) => e.key === "Enter" && handleAddTweet()}
        />
        <Button variant="outline" onClick={handleAddTweet} disabled={!tweetId.trim()}>
          Add
        </Button>
      </div>

      {twitterIds.length > 0 && (
        <ul className="divide-y overflow-hidden rounded-lg border bg-card">
          {twitterIds.map((id) => (
            <li key={id} className="flex items-center gap-1 py-2 pr-2 pl-4">
              <span className="min-w-0 flex-1 truncate font-mono text-sm">{id}</span>
              <Button variant="ghost" size="icon-sm" asChild>
                <a href={`https://x.com/i/status/${id}`} target="_blank" rel="noopener noreferrer" aria-label="Open tweet">
                  <ExternalLink />
                </a>
              </Button>
              <Button variant="ghost" size="icon-sm" aria-label="Remove tweet" onClick={() => handleRemoveTweet(id)}>
                <X />
              </Button>
            </li>
          ))}
        </ul>
      )}

      <div className="flex items-center justify-between gap-3 border-t pt-3">
        <p className="text-sm text-muted-foreground">
          {twitterIds.length === 0 ? (
            "Keep at least one tweet"
          ) : hasChanges() ? (
            <span className="text-amber-500">Unsaved changes</span>
          ) : (
            "All changes saved"
          )}
        </p>
        <Button onClick={handleSubmit} disabled={!hasChanges() || saving || twitterIds.length === 0}>
          {saving ? <Loader2 className="animate-spin" /> : <Save />}
          {saving ? "Saving..." : "Save"}
        </Button>
      </div>
    </div>
  );
}
