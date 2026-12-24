import { KeyValueInput } from "@/components/KeyValueInput";
import { LanguageInput } from "@/components/LanguageInput";
import ReadmeEditor from "@/components/ReadmeEditor";
import { TagInput } from "@/components/TagInput";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import ImageField from "./ImageField";
import ImagesField from "./ImagesField";
import ListField from "./ListField";

const without = (items, index) => items.filter((_, i) => i !== index);

function Control({ type, value, onChange, error, ...field }) {
  const { name, label, placeholder, prefix } = field;
  const list = {
    onAdd: (entry) => onChange([...value, entry]),
    onRemove: (index) => onChange(without(value, index)),
  };

  switch (type) {
    case "textarea":
      return (
        <Textarea
          id={name}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          aria-invalid={Boolean(error)}
          className="min-h-24"
        />
      );
    case "readme":
      return <ReadmeEditor id={name} content={value} onChange={onChange} />;
    case "image":
      return <ImageField id={name} value={value} onChange={onChange} round={field.round} />;
    case "images":
      return <ImagesField id={name} value={value} onChange={onChange} max={field.max} />;
    case "list":
      return <ListField value={value} onChange={onChange} itemName={field.itemName} />;
    case "tags":
      // Project tags are stored as { topic }, the others as plain text
      return (
        <TagInput
          id={name}
          tags={value.map((tag) => (field.tagKey ? tag[field.tagKey] : tag))}
          onAdd={(text) => list.onAdd(field.tagKey ? { [field.tagKey]: text } : text)}
          onRemove={list.onRemove}
          placeholder={placeholder}
        />
      );
    case "pairs":
      return <KeyValueInput items={value} {...list} keyPlaceholder="Title" valuePlaceholder="Value" />;
    case "languages":
      return <LanguageInput languages={value} {...list} />;
    default: {
      const input = (
        <Input
          id={name}
          type={type === "url" ? "url" : "text"}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          aria-label={label}
          aria-invalid={Boolean(error)}
          className={prefix && "sm:rounded-l-none"}
        />
      );
      if (!prefix) return input;
      return (
        <div className="flex max-sm:flex-col max-sm:gap-1">
          <span className="flex items-center rounded-l-md border border-r-0 bg-muted px-3 text-sm text-muted-foreground max-sm:border-0 max-sm:bg-transparent max-sm:px-0">
            {prefix}
          </span>
          {input}
        </div>
      );
    }
  }
}

export default function Field({ hint, error, ...field }) {
  const { name, label, type, optional, value, onChange } = field;

  if (type === "switch") {
    return (
      <div className="flex items-center gap-3">
        <Switch id={name} checked={value} onCheckedChange={onChange} />
        <Label htmlFor={name}>{label}</Label>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <Label htmlFor={name}>
        {label}
        {optional && <span className="font-normal text-muted-foreground">(optional)</span>}
      </Label>
      <Control {...field} error={error} />
      {error ? (
        <p className="text-sm text-destructive">{error}</p>
      ) : (
        hint && <p className="text-xs text-muted-foreground">{hint}</p>
      )}
    </div>
  );
}
