import { toast } from "sonner";

export const IMAGE_TYPES = "image/jpeg,image/png,image/webp";
// The upload limit of the site's host
const MAX_BYTES = 3 * 1024 * 1024;

// Picked files wait as { file, url } and are uploaded on save
export const imageSrc = (image) => image?.url ?? image;

export const pickImages = (files) =>
  [...files]
    .filter((file) => {
      const problem = !IMAGE_TYPES.split(",").includes(file.type)
        ? "use a JPEG, PNG or WebP"
        : file.size > MAX_BYTES && "must be 3 MB or smaller";
      if (problem) toast.error(`${file.name}: ${problem}`);
      return !problem;
    })
    .map((file) => ({ file, url: URL.createObjectURL(file) }));
