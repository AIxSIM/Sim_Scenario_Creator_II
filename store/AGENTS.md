<!-- Parent: ../AGENTS.md -->
<!-- Generated: 2026-06-29 | Updated: 2026-06-29 -->

# store

## Purpose
Pinia 상태 관리 스토어. 전역 애플리케이션 상태를 관리 (인증, 프로젝트, 신호 데이터).

## Key Files
| File | Description |
|------|-------------|
| `auth.ts` | 인증 상태 — 로그인/로그아웃, 사용자 정보, 토큰 관리 |
| `project.ts` | 프로젝트 상태 — 현재 프로젝트, 시나리오, 맵 데이터 관리 |
| `signal.ts` | 신호 상태 — 신호 그룹, 위상, 타이밍 관리 |

## For AI Agents

### Working In This Directory
- Pinia store 정의 (`defineStore`)
- Composables에서 store를 import하여 사용 (`useAuthStore()`, `useProjectStore()`)
- 서버 API와 통신하여 데이터 fetch/mutate

<!-- MANUAL: -->
