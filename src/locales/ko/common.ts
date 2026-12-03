import type { Messages } from "@/lib/i18n";

/** Shared chrome: app title, navigation, generic buttons. Feature areas keep their own files. */
export const common: Messages = {
  // Counts: Korean has no plural, so both keys share one value.
  "{n} version": "버전 {n}개",
  "{n} versions": "버전 {n}개",
  "{n} file": "파일 {n}개",
  "{n} files": "파일 {n}개",
  "{n} sites": "사이트 {n}개",
  "{n} token": "토큰 {n}개",
  "{n} tokens": "토큰 {n}개",
  // Language switch
  "Choose a language": "언어 선택",
  "My artifacts": "내 아티팩트",
  "artifact-site — manage your agent’s work and collaborate": "artifact-site — 에이전트 작업물을 관리하고 함께 협업하기",
  "Manage your agent’s pages, reports and documents. Share a link, discuss with your collaborators, and let an agent keep improving the work.": "에이전트가 만든 페이지, 보고서, 문서를 관리하세요. 링크로 공유하고 공동작업자와 토론하면서, 에이전트가 작업물을 계속 개선하도록 맡기세요.",
};
