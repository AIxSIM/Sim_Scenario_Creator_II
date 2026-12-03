<!-- Parent: ../AGENTS.md -->
<!-- Generated: 2026-06-29 | Updated: 2026-06-29 -->

# middleware

## Purpose
Nuxt 3 페이지 미들웨어. 라우트 진입 전 인증 검사, 로깅 등을 처리.

## Key Files
| File | Description |
|------|-------------|
| `admin.ts` | 관리자 권한 확인 미들웨어 |
| `user-only.ts` | 로그인 사용자 전용 페이지 보호 |

## For AI Agents

### Working In This Directory
- Nuxt 3 auto-registers middleware by filename
- 페이지 컴포넌트에서 `definePageMeta({ middleware: 'admin' })`로 적용

<!-- MANUAL: -->
