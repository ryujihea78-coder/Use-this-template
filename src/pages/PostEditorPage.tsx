import { useNavigate, useParams } from "react-router";
import { useIsOwner } from "@/features/auth";
import { PostForm, usePost, usePostMutations } from "@/features/posts";
import type { Post, PostInput } from "@/models";
import { paths } from "@/shared/config/paths.ts";
import { AsyncContent, Page } from "@/shared/ui";
import { NotFoundPage } from "./NotFoundPage.tsx";

/** /me/posts/new(새 글) · /me/posts/:id/edit(고치기 · 지우기) — 로그인해야 열림 */
export function PostEditorPage() {
  const { id } = useParams();
  return id ? <EditPost id={id} /> : <NewPost />;
}

function NewPost() {
  const navigate = useNavigate();
  const { create, saving, error } = usePostMutations();

  async function handleSubmit(input: PostInput) {
    const post = await create(input);
    if (post) navigate(paths.post.to(post.id));
  }

  return (
    <Page title="새 글">
      <PostForm submitLabel="올리기" pending={saving} error={error} onSubmit={handleSubmit} />
    </Page>
  );
}

function EditPost({ id }: { id: string }) {
  const post = usePost(id);
  return (
    <AsyncContent state={post} empty={<NotFoundPage />}>
      {(item) => <EditForm post={item} />}
    </AsyncContent>
  );
}

function EditForm({ post }: { post: Post }) {
  const navigate = useNavigate();
  const isOwner = useIsOwner(post.userId);
  const { update, remove, saving, error } = usePostMutations();

  // 남의 글은 고치기 화면을 보이지 않음 — 막는 것은 firestore.rules(예시 데이터는 memory/rules.ts)
  if (!isOwner) return <NotFoundPage />;

  async function handleSubmit(input: PostInput) {
    const updated = await update(post.id, input);
    if (updated) navigate(paths.post.to(updated.id));
  }

  async function handleDelete() {
    if (!window.confirm("이 글과 댓글을 지울까요? 되돌릴 수 없습니다.")) return;
    if (await remove(post.id)) navigate(paths.me.to());
  }

  return (
    <Page title="글 고치기" back={{ to: paths.post.to(post.id), label: "글로 돌아가기" }}>
      <PostForm
        key={post.id}
        initial={{ title: post.title, body: post.body }}
        submitLabel="저장"
        pending={saving}
        error={error}
        onSubmit={handleSubmit}
        onDelete={handleDelete}
      />
    </Page>
  );
}
