import { Link } from "react-router";
import type { Album, User } from "@/models";
import { paths } from "@/shared/config/paths.ts";
import { Card } from "@/shared/ui";

interface AlbumCardProps {
  album: Album;
  /** 있으면 만든 사람 이름을 아래에 */
  owner?: User;
}

/** 앨범 한 칸 */
export function AlbumCard({ album, owner }: AlbumCardProps) {
  return (
    <Link to={paths.album.to(album.id)} className="block">
      <Card interactive>
        <p className="truncate font-semibold">{album.title}</p>
        {owner && <p className="mt-1 truncate text-xs text-muted-foreground">{owner.name}</p>}
      </Card>
    </Link>
  );
}
