const dateFormat = new Intl.DateTimeFormat("ko-KR", { dateStyle: "medium", timeStyle: "short" });

/** ISO 날짜 글자 → 「2026. 11. 28. 오후 6:00」 */
export function formatDate(iso: string): string {
  return dateFormat.format(new Date(iso));
}
