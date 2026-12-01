import type { ReactNode } from "react";
import { loadable } from "@/shared/data/loadable.ts";
import {
  Alert,
  AsyncContent,
  Avatar,
  Banner,
  Button,
  ButtonLink,
  Card,
  EmptyState,
  Field,
  Input,
  Page,
  Section,
  Spinner,
  Textarea,
} from "@/shared/ui";

/**
 * /dev/ui — 화면 부품 모아 보기(npm run dev에서만 열림).
 * 부품을 새로 만들거나 고치면 여기에 한 줄 더해 모양을 한눈에 확인합니다(docs/recipes/add-component.md).
 */
export function UiGalleryPage() {
  return (
    <Page title="화면 부품" description="src/shared/ui — 색은 src/app/styles.css의 디자인 토큰">
      <Section title="Button · ButtonLink">
        <Row>
          <Button>primary</Button>
          <Button variant="secondary">secondary</Button>
          <Button variant="ghost">ghost</Button>
          <Button variant="danger">danger</Button>
          <Button variant="link">link</Button>
          <Button disabled>disabled</Button>
        </Row>
        <Row>
          <Button size="sm">size sm</Button>
          <Button size="md">size md</Button>
          <ButtonLink variant="secondary" to="/">
            ButtonLink(링크)
          </ButtonLink>
        </Row>
      </Section>

      <Section title="Field · Input · Textarea">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="제목" hint="100자까지">
            <Input placeholder="입력 칸" />
          </Field>
          <Field label="이미지 주소" error="이미지 주소는 https://로 시작해야 합니다.">
            <Input defaultValue="http://" />
          </Field>
          <Field label="본문" className="sm:col-span-2">
            <Textarea rows={3} placeholder="여러 줄" />
          </Field>
        </div>
      </Section>

      <Section title="Card · Avatar">
        <div className="grid gap-3 sm:grid-cols-3">
          <Card>기본</Card>
          <Card interactive>interactive — 마우스를 올려 보세요</Card>
          <Card className="flex items-center gap-3">
            <Avatar name="오즈" />
            <Avatar name="김하늘" size="sm" />
          </Card>
        </div>
      </Section>

      <Section title="Banner — 화면 맨 위 띠(app/layouts/EnvNotice가 씀)">
        <Banner title="비어 있는 환경 변수가 있습니다" onClose={() => {}}>
          <p>
            Google Analytics — <code className="font-mono">측정 ID 키</code> → 방문 통계를 모으지 않음
          </p>
        </Banner>
        <Banner tone="info">안내(info) — 닫기 단추 없이</Banner>
      </Section>

      <Section title="Alert · EmptyState · Spinner">
        <Alert>오류(error) — 이메일 또는 비밀번호가 맞지 않습니다.</Alert>
        <Alert tone="info">안내(info)</Alert>
        <Alert tone="notice">주의(notice) — 고칠 내용이 없습니다.</Alert>
        <EmptyState title="아직 글이 없습니다." description="첫 글을 써 보세요." action={<Button size="sm">새 글</Button>} />
        <Spinner />
      </Section>

      <Section title="AsyncContent — 불러오는 값의 네 가지 상태">
        <div className="grid gap-3 sm:grid-cols-2">
          <Example label="받는 중(loading)">
            <AsyncContent state={loadable.loading(loadable.idle<string[]>([]))}>{renderItems}</AsyncContent>
          </Example>
          <Example label="오류(error)">
            <AsyncContent state={loadable.failure(loadable.idle<string[]>([]), "서버에 연결하지 못했습니다.")}>
              {renderItems}
            </AsyncContent>
          </Example>
          <Example label="비었음(success, 빈 목록)">
            <AsyncContent state={loadable.success<string[]>([])} empty={<EmptyState title="비었습니다." />}>
              {renderItems}
            </AsyncContent>
          </Example>
          <Example label="데이터(success)">
            <AsyncContent state={loadable.success(["강", "폭포", "숲"])}>{renderItems}</AsyncContent>
          </Example>
        </div>
      </Section>
    </Page>
  );
}

function Row({ children }: { children: ReactNode }) {
  return <div className="flex flex-wrap items-center gap-2">{children}</div>;
}

function Example({ label, children }: { label: string; children: ReactNode }) {
  return (
    <Card>
      <p className="mb-2 text-xs font-medium text-muted-foreground">{label}</p>
      {children}
    </Card>
  );
}

function renderItems(items: string[]) {
  return <p className="text-sm">{items.join(" · ")}</p>;
}
