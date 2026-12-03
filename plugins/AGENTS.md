<!-- Parent: ../AGENTS.md -->
<!-- Generated: 2026-06-29 | Updated: 2026-06-29 -->

# plugins

## Purpose
Nuxt 3 플러그인. 앱 초기화 시 전역 기능을 등록 (인증, 이벤트 버스, 아이콘, 로거).

## Key Files
| File | Description |
|------|-------------|
| `auth.ts` | 전역 인증 상태 초기화 및 토큰 복원 |
| `eventbus.ts` | mitt 기반 전역 이벤트 버스 등록 |
| `fontawesome.ts` | FontAwesome 아이콘 라이브러리 전역 등록 |
| `logger.ts` | 전역 로깅 유틸리티 |

## For AI Agents

### Working In This Directory
- Nuxt 3 auto-registers plugins in this directory
- 플러그인은 `nuxt.config.ts`의 `plugins` 배열 대신 파일 기반 등록 사용
- `auth.ts`는 서버 API의 인증 미들웨어와 별개 — 클라이언트 사이드 전용

<!-- MANUAL: -->
