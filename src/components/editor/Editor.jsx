"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Save } from "lucide-react";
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
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useLeaveGuard } from "@/hooks/useLeaveGuard";
import { useS3Upload } from "@/hooks/useS3Upload";
import { cleanForm, findErrors, slugify, toForm } from "@/lib/form";
import Field from "./Field";

const isSame = (a, b) => JSON.stringify(a) === JSON.stringify(b);

// Edits one item, a tab at a time. `onSave` gets only the fields that changed.
export default function Editor({ tabs, item, isNew = false, slug, onSave }) {
  const router = useRouter();
  const { upload } = useS3Upload();
  const [form, setForm] = useState(() => toForm(tabs, item));
  const [tab, setTab] = useState(tabs[0].label);
  const [showErrors, setShowErrors] = useState(false);
  const [saving, setSaving] = useState(false);

  const saved = useMemo(() => cleanForm(tabs, toForm(tabs, item)), [tabs, item]);
  const values = cleanForm(tabs, form);
  const changed = Object.keys(values).filter((name) => !isSame(values[name], saved[name]));
  const dirty = changed.length > 0;
  const errors = showErrors ? findErrors(tabs, values) : {};
  const [leavingTo, stay] = useLeaveGuard(dirty && !saving);

  const setField = (name, value) =>
    setForm((prev) => {
      const next = { ...prev, [name]: value };
      // A new project's address follows its name until it is typed by hand
      if (slug && name === slug.from && prev[slug.to] === slugify(prev[slug.from])) {
        next[slug.to] = slugify(value);
      }
      return next;
    });

  const uploadFile = (value) => (value?.file ? upload(value.file) : value);

  const save = async () => {
    if (saving || !dirty) return;
    const found = findErrors(tabs, values);
    if (Object.keys(found).length > 0) {
      setShowErrors(true);
      const hasError = ({ fields = [] }) => fields.some(({ name }) => found[name]);
      if (!hasError(tabs.find(({ label }) => label === tab))) setTab(tabs.find(hasError).label);
      toast.error(Object.values(found)[0]);
      return;
    }

    setSaving(true);
    try {
      const changes = {};
      for (const name of isNew ? Object.keys(values) : changed) {
        const value = values[name];
        changes[name] = Array.isArray(value)
          ? await Promise.all(value.map(uploadFile))
          : await uploadFile(value);
      }
      // Uploaded files are links from here on, so a retry doesn't send them again
      setForm((prev) => {
        const uploaded = Object.keys(changes).filter((name) => !isSame(changes[name], values[name]));
        return { ...prev, ...Object.fromEntries(uploaded.map((name) => [name, changes[name]])) };
      });
      await onSave(changes);
      setShowErrors(false);
    } catch (error) {
      toast.error(error.message || "Couldn't save");
    } finally {
      setSaving(false);
    }
  };

  const latestSave = useRef(save);
  useEffect(() => {
    latestSave.current = save;
  });
  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "s") {
        e.preventDefault();
        latestSave.current();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <div>
      <Tabs value={tab} onValueChange={setTab} className="gap-4">
        {tabs.length > 1 && (
          <div className="overflow-x-auto">
            <TabsList>
              {tabs.map(({ label, fields = [] }) => (
                <TabsTrigger key={label} value={label} className="px-4">
                  {label}
                  {fields.some(({ name }) => errors[name]) && (
                    <span className="size-1.5 rounded-full bg-destructive" aria-label="Needs a fix" />
                  )}
                </TabsTrigger>
              ))}
            </TabsList>
          </div>
        )}
        {tabs.map(({ label, fields = [], content }) => (
          <TabsContent key={label} value={label}>
            {content ?? (
              <div className="space-y-6 rounded-lg border bg-card p-5 max-sm:p-4">
                {fields.map((field) => (
                  <Field
                    key={field.name}
                    {...field}
                    value={form[field.name]}
                    error={errors[field.name]}
                    onChange={(value) => setField(field.name, value)}
                  />
                ))}
              </div>
            )}
          </TabsContent>
        ))}
      </Tabs>

      <div className="sticky bottom-0 z-10 mt-4 flex items-center justify-between gap-3 border-t bg-background py-3">
        <p className="text-sm text-muted-foreground" aria-live="polite">
          {dirty ? <span className="text-amber-500">Unsaved changes</span> : isNew ? "Fill in each tab, then save" : "All changes saved"}
        </p>
        <div className="flex gap-2">
          {dirty && !isNew && (
            <Button variant="ghost" onClick={() => setForm(toForm(tabs, item))} disabled={saving}>
              Undo changes
            </Button>
          )}
          <Button onClick={save} disabled={!dirty || saving}>
            {saving ? <Loader2 className="animate-spin" /> : <Save />}
            {saving ? "Saving..." : "Save"}
          </Button>
        </div>
      </div>

      <AlertDialog open={leavingTo !== null} onOpenChange={(open) => !open && stay()}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Leave without saving?</AlertDialogTitle>
            <AlertDialogDescription>Your changes on this page will be lost.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Stay</AlertDialogCancel>
            <AlertDialogAction onClick={() => router.push(leavingTo)}>Leave</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
