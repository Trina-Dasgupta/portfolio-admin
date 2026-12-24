"use client";

import { useEffect, useState } from "react";
import { ExternalLink, Loader2 } from "lucide-react";
import { toast } from "sonner";
import CvUpload from "@/components/CvUpload";
import Editor from "@/components/editor/Editor";
import PageHeader from "@/components/PageHeader";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";
import { SITE_URL } from "@/lib/collections";

const TABS = [
  {
    label: "Profile",
    fields: [
      { name: "profilePic", label: "Photo", type: "image", round: true },
      { name: "name", label: "Name" },
      { name: "role", label: "Role", placeholder: "AI/ML Engineer" },
      { name: "miniDescription", label: "Headline", hint: "The line under your name" },
      { name: "currentFocus", label: "Working on now" },
      { name: "description", label: "About you", type: "textarea" },
    ],
  },
  { label: "Skills", fields: [{ name: "skills", label: "Skills", type: "tags", placeholder: "LangGraph" }] },
  { label: "Home page", fields: [{ name: "aboutReadme", label: "Home page README", type: "readme" }] },
  { label: "CV", content: <CvUpload /> },
];

export default function AboutPage() {
  // undefined while loading, null when it couldn't be loaded
  const [about, setAbout] = useState(undefined);

  useEffect(() => {
    api("/about")
      .then(setAbout)
      .catch(() => setAbout(null));
  }, []);

  const save = async (changes) => {
    await api("/about", { method: "PATCH", body: changes });
    setAbout((current) => ({ ...current, ...changes }));
    toast.success("Saved. It can take a minute to show on your site.");
  };

  return (
    <div className="mx-auto w-full max-w-4xl space-y-5">
      <PageHeader title="About" description="Your profile, skills, home page and CV">
        <Button variant="outline" size="sm" asChild>
          <a href={SITE_URL} target="_blank" rel="noopener noreferrer">
            <ExternalLink /> View on site
          </a>
        </Button>
      </PageHeader>
      {about === undefined ? (
        <div className="flex justify-center p-16">
          <Loader2 className="size-8 animate-spin text-primary" />
        </div>
      ) : about === null ? (
        <p className="rounded-lg border border-dashed p-10 text-center">
          Couldn&apos;t load your profile. Reload the page to try again.
        </p>
      ) : (
        <Editor tabs={TABS} item={about} onSave={save} />
      )}
    </div>
  );
}
