import { useRef } from "react";
import { ImageIcon, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { IMAGE_TYPES, imageSrc, pickImages } from "@/lib/images";

export default function ImageField({ id, value, onChange, round }) {
  const input = useRef(null);
  const src = imageSrc(value);

  const handleFile = (e) => {
    const [image] = pickImages(e.target.files);
    e.target.value = "";
    if (image) onChange(image);
  };

  return (
    <div className="flex items-center gap-4">
      <div
        className={`flex size-20 shrink-0 items-center justify-center overflow-hidden border bg-muted ${
          round ? "rounded-full" : "rounded-lg"
        }`}
      >
        {src ? (
          <img src={src} alt="" className={`size-full ${round ? "object-cover" : "object-contain"}`} />
        ) : (
          <ImageIcon className="size-6 text-muted-foreground" />
        )}
      </div>
      <input ref={input} id={id} type="file" accept={IMAGE_TYPES} className="hidden" onChange={handleFile} />
      <Button variant="outline" size="sm" onClick={() => input.current.click()}>
        <Upload /> {src ? "Change" : "Choose image"}
      </Button>
    </div>
  );
}
