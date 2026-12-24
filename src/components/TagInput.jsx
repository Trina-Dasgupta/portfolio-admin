"use client";

import { useState } from "react";
import { X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export const TagInput = ({ id, tags, onAdd, onRemove, placeholder }) => {
  const [value, setValue] = useState("");

  const handleAdd = () => {
    const tag = value.trim();
    if (tag && !tags.includes(tag)) onAdd(tag);
    setValue("");
  };

  return (
    <div className="space-y-3">
      {tags.length > 0 && (
        <ul className="flex flex-wrap gap-2">
          {tags.map((tag, i) => (
            <li key={`${i}-${tag}`}>
              <Badge variant="secondary" className="gap-1 py-1 pr-1 pl-2.5 text-sm font-normal">
                {tag}
                <button
                  type="button"
                  onClick={() => onRemove(i)}
                  aria-label={`Remove ${tag}`}
                  className="rounded p-0.5 text-muted-foreground hover:bg-background hover:text-foreground"
                >
                  <X className="size-3.5" />
                </button>
              </Badge>
            </li>
          ))}
        </ul>
      )}
      <div className="flex gap-2">
        {/* Leaving the box adds what was typed, so it can't be lost on save */}
        <Input
          id={id}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onBlur={handleAdd}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.nativeEvent.isComposing) {
              e.preventDefault();
              handleAdd();
            }
          }}
          placeholder={placeholder && `For example, ${placeholder}`}
        />
        <Button type="button" variant="outline" onClick={handleAdd}>
          Add
        </Button>
      </div>
    </div>
  );
};
