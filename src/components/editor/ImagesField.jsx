import { useRef } from "react";
import { ChevronLeft, ChevronRight, ImagePlus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { IMAGE_TYPES, imageSrc, pickImages } from "@/lib/images";
import { move } from "./move";

export default function ImagesField({ id, value, onChange, max }) {
  const input = useRef(null);

  const handleFiles = (e) => {
    const picked = pickImages(e.target.files);
    e.target.value = "";
    if (value.length + picked.length > max) toast.error(`You can add up to ${max} images`);
    onChange([...value, ...picked].slice(0, max));
  };

  return (
    <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
      {value.map((image, i) => (
        <div key={`${i}-${imageSrc(image)}`} className="overflow-hidden rounded-lg border">
          <img src={imageSrc(image)} alt={`Image ${i + 1}`} className="aspect-video w-full bg-muted object-contain" />
          <div className="flex items-center justify-between border-t p-1">
            <div className="flex">
              <Button variant="ghost" size="icon-sm" aria-label="Move earlier" disabled={i === 0} onClick={() => onChange(move(value, i, -1))}>
                <ChevronLeft />
              </Button>
              <Button variant="ghost" size="icon-sm" aria-label="Move later" disabled={i === value.length - 1} onClick={() => onChange(move(value, i, 1))}>
                <ChevronRight />
              </Button>
            </div>
            <span className="text-xs text-muted-foreground">{i + 1}</span>
            <Button variant="ghost" size="icon-sm" aria-label="Remove image" onClick={() => onChange(value.filter((_, index) => index !== i))}>
              <Trash2 />
            </Button>
          </div>
        </div>
      ))}
      {value.length < max && (
        <button
          type="button"
          onClick={() => input.current.click()}
          className="flex min-h-32 flex-col items-center justify-center gap-2 rounded-lg border border-dashed text-sm text-muted-foreground transition-colors hover:bg-accent/50 hover:text-foreground"
        >
          <ImagePlus className="size-6" />
          Add images ({value.length}/{max})
        </button>
      )}
      <input ref={input} id={id} type="file" accept={IMAGE_TYPES} multiple className="hidden" onChange={handleFiles} />
    </div>
  );
}
