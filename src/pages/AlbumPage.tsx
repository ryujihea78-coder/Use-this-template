import { useNavigate, useParams } from "react-router";
import { AlbumTitleForm, useAlbum, useAlbumMutations } from "@/features/albums";
import { useIsOwner } from "@/features/auth";
import { PhotoForm, PhotoGrid, usePhotoList, usePhotoMutations } from "@/features/photos";
import { UserName, useUserLookup } from "@/features/users";
import type { Album } from "@/models";
import { paths } from "@/shared/config/paths.ts";
import { Alert, AsyncContent, Button, EmptyState, Page, Section } from "@/shared/ui";
import { NotFoundPage } from "./NotFoundPage.tsx";

/** /albums/:id — 앨범 하나와 사진. 앨범 주인은 사진을 더하고 지우고, 이름을 고치거나 앨범을 지움 */
export function AlbumPage() {
  const { id } = useParams();
  const album = useAlbum(id);

  return (
    <AsyncContent state={album} empty={<NotFoundPage />}>
      {(item) => <AlbumView album={item} />}
    </AsyncContent>
  );
}

function AlbumView({ album }: { album: Album }) {
  const isOwner = useIsOwner(album.userId);
  const ownerOf = useUserLookup();
  const photos = usePhotoList(album.id);
  const photoMutations = usePhotoMutations();

  return (
    <Page
      back={{ to: paths.albums.to(), label: "앨범 목록" }}
      title={album.title}
      description={
        <>
          <UserName user={ownerOf(album.userId)} /> · 사진 {photos.data.length}
        </>
      }
    >
      <AsyncContent state={photos} empty={<EmptyState title="아직 사진이 없습니다." />}>
        {(items) => (
          <PhotoGrid
            photos={items}
            onDelete={isOwner ? (photo) => void photoMutations.remove(photo.id) : undefined}
          />
        )}
      </AsyncContent>

      {isOwner && (
        <Section title="앨범 관리" className="border-t border-border pt-6">
          {photoMutations.error && <Alert>{photoMutations.error}</Alert>}
          <PhotoForm
            pending={photoMutations.saving}
            onSubmit={async (values) => (await photoMutations.create({ albumId: album.id, ...values })) !== null}
          />
          <AlbumSettings album={album} />
        </Section>
      )}
    </Page>
  );
}

/** 앨범 이름 고치기 · 앨범 지우기 */
function AlbumSettings({ album }: { album: Album }) {
  const navigate = useNavigate();
  const { update, remove, saving, error } = useAlbumMutations();

  async function handleDelete() {
    if (!window.confirm("이 앨범과 담긴 사진을 지울까요? 되돌릴 수 없습니다.")) return;
    if (await remove(album.id)) navigate(paths.me.to());
  }

  return (
    <>
      {error && <Alert>{error}</Alert>}
      <AlbumTitleForm
        key={album.title}
        label="앨범 이름"
        initial={album.title}
        submitLabel="이름 고치기"
        pending={saving}
        onSubmit={async (title) => (await update(album.id, { title })) !== null}
      />
      <Button variant="danger" disabled={saving} onClick={handleDelete}>
        앨범 지우기
      </Button>
    </>
  );
}
