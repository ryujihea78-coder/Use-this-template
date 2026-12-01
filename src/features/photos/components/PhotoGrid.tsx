import type { Photo } from "@/models";
import { PhotoCard } from "./PhotoCard.tsx";

interface PhotoGridProps {
  photos: Photo[];
  /** 있으면 사진마다 「지우기」 */
  onDelete?: (photo: Photo) => void;
}

/** 사진 격자 */
export function PhotoGrid({ photos, onDelete }: PhotoGridProps) {
  return (
    <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
      {photos.map((photo) => (
        <li key={photo.id}>
          <PhotoCard photo={photo} onDelete={onDelete ? () => onDelete(photo) : undefined} />
        </li>
      ))}
    </ul>
  );
}
