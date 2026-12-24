import { ArrowDown, ArrowUp, Plus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { move } from "./move";

// Full sentences, each in its own box, in the order the site shows them
export default function ListField({ value, onChange, itemName }) {
  return (
    <div className="space-y-3">
      {value.map((text, i) => (
        <div key={i} className="flex items-start gap-1">
          <Textarea
            value={text}
            onChange={(e) => onChange(value.map((old, index) => (index === i ? e.target.value : old)))}
            aria-label={`${itemName} ${i + 1}`}
            autoFocus={text === ""}
            className="min-h-10"
          />
          <div className="flex shrink-0 max-sm:flex-col">
            <Button variant="ghost" size="icon-sm" aria-label="Move up" disabled={i === 0} onClick={() => onChange(move(value, i, -1))}>
              <ArrowUp />
            </Button>
            <Button variant="ghost" size="icon-sm" aria-label="Move down" disabled={i === value.length - 1} onClick={() => onChange(move(value, i, 1))}>
              <ArrowDown />
            </Button>
            <Button variant="ghost" size="icon-sm" aria-label={`Remove ${itemName}`} onClick={() => onChange(value.filter((_, index) => index !== i))}>
              <X />
            </Button>
          </div>
        </div>
      ))}
      <Button variant="outline" size="sm" onClick={() => onChange([...value, ""])}>
        <Plus /> Add {itemName}
      </Button>
    </div>
  );
}
