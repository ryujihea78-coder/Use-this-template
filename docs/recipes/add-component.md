# 화면 부품 만들기 · 색 바꾸기

## 어디에 둘까

| 무엇 | 자리 | 예 |
|---|---|---|
| 여러 기능이 같이 쓰는 모양 — 데이터를 모름 | `src/shared/ui` | Button · Card · Field · Badge |
| 한 기능의 데이터를 그리는 부품 | `src/features/<이름>/components` | PostCard · CommentList · PhotoGrid |
| 화면 한 장 — 훅을 부르고 부품을 조립 | `src/pages` | HomePage · AlbumPage |

기능의 부품은 props로만 그립니다. store · hooks · api를 import하면 층 검사가 막습니다. 데이터는 페이지가 훅에서 받아 넘깁니다.

## shared/ui 부품 — Badge를 예로

```tsx
// src/shared/ui/Badge.tsx
import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";
import { cn } from "../lib/cn.ts";

const badgeVariants = cva("inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium", {
  variants: {
    tone: {
      neutral: "bg-muted text-muted-foreground",
      primary: "bg-primary text-primary-foreground",
      danger: "bg-danger-soft text-danger",
    },
  },
  defaultVariants: { tone: "neutral" },
});

export interface BadgeProps extends ComponentProps<"span">, VariantProps<typeof badgeVariants> {}

/** 작은 표시 — 「고정」 · 「새 글」 */
export function Badge({ className, tone, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ tone }), className)} {...props} />;
}
```

지키는 것 :

1. **HTML 속성을 그대로 받음** — `ComponentProps<"span">`을 이어받고 `...props`로 넘김(onClick · aria-* · id …)
2. **className은 덧붙임** — `cn(기본, className)`. 겹치는 Tailwind 클래스는 뒤의 것(밖에서 준 것)이 이김
3. **갈래는 cva** — 색 · 크기처럼 정해진 갈래는 variants로. 갈래 이름은 모양이 아니라 뜻으로(`danger`, `red`가 아님)
4. **색은 토큰** — `bg-primary` · `text-muted-foreground`처럼 토큰 이름만. `bg-slate-900` 같은 팔레트 색을 부품에 직접 쓰지 않음
5. **내보내기** — `src/shared/ui/index.ts`에 한 줄, 쓰는 곳은 `import { Badge } from "@/shared/ui"`
6. **모아 보기** — `src/pages/dev/UiGalleryPage.tsx`에 한 줄 더해 `npm run dev` → `/dev/ui`에서 갈래마다 확인

컴포넌트가 아닌 것(cva 결과 등)을 다른 파일과 나눠 쓸 때는 따로 파일을 둡니다(예 : `buttonVariants.ts`). 한 파일에서 컴포넌트와 다른 값을 함께 내보내면 저장할 때의 바로 고침(Fast Refresh)이 풀립니다.

## 기능의 부품

- 데이터는 모델 타입으로 받음 — `{ post: Post }`
- 사용자의 동작은 함수 props로 — `onDelete?: () => void`. 함수가 없으면 단추를 그리지 않음(권한은 페이지가 판단)
- 다른 기능의 부품이 들어갈 자리는 `ReactNode`로 — `PostArticle`의 `author`에 페이지가 `<UserName>`을 넣음. 기능끼리는 서로 import하지 않음
- 입력 칸의 글자 수는 모델에서 — `maxLength={postModel.fields.title.maxLength}`

## 색 바꾸기

`src/app/styles.css`의 `@theme`만 고칩니다. 예 : 주 버튼을 파란색으로

```css
--color-primary: oklch(54.6% 0.245 262.881); /* blue-600 */
--color-ring: oklch(54.6% 0.245 262.881);
```

토큰 이름은 shadcn/ui와 같은 체계(DAY 32)입니다. 새 토큰(예 : `--color-success`)을 더하면 `bg-success` · `text-success`를 바로 쓸 수 있습니다.
