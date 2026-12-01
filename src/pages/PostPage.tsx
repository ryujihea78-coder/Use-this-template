import { useParams } from "react-router";
import { LoginPrompt, useCurrentUser } from "@/features/auth";
import { CommentForm, CommentList, useCommentList, useCommentMutations } from "@/features/comments";
import { PostArticle, usePost } from "@/features/posts";
import { UserName, useUserLookup } from "@/features/users";
import type { Comment, Post } from "@/models";
import { paths } from "@/shared/config/paths.ts";
import { Alert, AsyncContent, ButtonLink, EmptyState, Page, Section } from "@/shared/ui";
import { NotFoundPage } from "./NotFoundPage.tsx";

/** /posts/:id — 글 하나와 댓글 */
export function PostPage() {
  const { id } = useParams();
  const post = usePost(id);

  return (
    <AsyncContent state={post} empty={<NotFoundPage />}>
      {(item) => <PostView post={item} />}
    </AsyncContent>
  );
}

function PostView({ post }: { post: Post }) {
  const user = useCurrentUser();
  const authorOf = useUserLookup();
  const comments = useCommentList(post.id);
  const { create, remove, saving, error } = useCommentMutations();
  const isAuthor = user?.id === post.userId;

  // 댓글은 쓴 사람, 또는 글 쓴 사람이 지움(firestore.rules와 같은 규칙)
  const canDelete = (comment: Comment) => user !== null && (comment.userId === user.id || isAuthor);

  return (
    <Page back={{ to: paths.home.to(), label: "글 목록" }}>
      <PostArticle
        post={post}
        author={<UserName user={authorOf(post.userId)} />}
        actions={
          isAuthor && (
            <ButtonLink variant="secondary" to={paths.editPost.to(post.id)}>
              고치기
            </ButtonLink>
          )
        }
      />

      <Section title={`댓글 ${comments.data.length}`} className="border-t border-border pt-6">
        <AsyncContent state={comments} empty={<EmptyState title="아직 댓글이 없습니다." />}>
          {(items) => (
            <CommentList
              comments={items}
              renderAuthor={(comment) => <UserName user={authorOf(comment.userId)} />}
              canDelete={canDelete}
              onDelete={(comment) => void remove(comment.id)}
            />
          )}
        </AsyncContent>
        {error && <Alert>{error}</Alert>}
        {user ? (
          <CommentForm
            pending={saving}
            onSubmit={async (body) => (await create({ postId: post.id, body })) !== null}
          />
        ) : (
          <LoginPrompt from={paths.post.to(post.id)} action="댓글을 쓸" />
        )}
      </Section>
    </Page>
  );
}
