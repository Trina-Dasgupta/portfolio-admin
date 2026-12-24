"use client";

import { useEffect, useRef, useState } from "react";
import { ExternalLink, FileText, Loader2, Upload } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const CV_URL = `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/admin/cv`;
const MAX_BYTES = 4 * 1024 * 1024;

const formatSize = (bytes) =>
  bytes < 1024 * 1024
    ? `${Math.max(1, Math.round(bytes / 1024))} KB`
    : `${(bytes / 1024 / 1024).toFixed(1)} MB`;

export default function CvUpload() {
  const input = useRef(null);
  // undefined while loading, null when no CV has been uploaded
  const [cv, setCv] = useState(undefined);
  const [failed, setFailed] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    fetch(`${CV_URL}/info`)
      .then((res) => res.json())
      .then((json) => (json.success ? setCv(json.data) : setFailed(true)))
      .catch(() => setFailed(true));
  }, []);

  const handleFile = async (e) => {
    const file = e.target.files[0];
    e.target.value = "";
    if (!file) return;
    if (file.type !== "application/pdf") return toast.error("Please choose a PDF file");
    if (file.size > MAX_BYTES) return toast.error("The PDF must be under 4 MB");

    setUploading(true);
    try {
      const res = await fetch(CV_URL, {
        method: "PUT",
        credentials: "include",
        headers: {
          "Content-Type": "application/pdf",
          "X-File-Name": encodeURIComponent(file.name),
        },
        body: file,
      });
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json.message);
      setCv(json.data);
      setFailed(false);
      toast.success("CV updated. It is on your site now.");
    } catch (err) {
      toast.error(err.message || "CV upload failed");
    } finally {
      setUploading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>CV</CardTitle>
        <CardDescription>
          The PDF recruiters download from your site. Uploading a new one replaces it
          straight away. Everything in it is public, including your phone number.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex min-w-0 items-center gap-3">
          <FileText className="size-8 shrink-0 text-muted-foreground" />
          <div className="min-w-0 text-sm">
            {cv ? (
              <>
                <p className="truncate font-medium">{cv.fileName}</p>
                <p className="text-muted-foreground">
                  {formatSize(cv.size)}, uploaded {new Date(cv.updatedAt).toLocaleString()}
                </p>
              </>
            ) : (
              <p className="text-muted-foreground">
                {failed
                  ? "Couldn't load the current CV"
                  : cv === null
                  ? "No CV uploaded yet"
                  : "Loading..."}
              </p>
            )}
          </div>
        </div>
        <div className="flex gap-2">
          {cv && (
            <Button variant="outline" asChild>
              <a href={CV_URL} target="_blank" rel="noopener noreferrer">
                <ExternalLink className="w-4 h-4 mr-2" />
                View
              </a>
            </Button>
          )}
          <input
            ref={input}
            id="cvUpload"
            type="file"
            accept="application/pdf"
            aria-label="CV PDF"
            className="hidden"
            onChange={handleFile}
          />
          <Button onClick={() => input.current.click()} disabled={uploading}>
            {uploading ? (
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            ) : (
              <Upload className="w-4 h-4 mr-2" />
            )}
            {uploading ? "Uploading..." : cv ? "Replace CV" : "Upload CV"}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
