<!-- Parent: ../AGENTS.md -->
<!-- Generated: 2026-06-29 | Updated: 2026-06-29 -->

# utils

## Purpose
공유 유틸리티 함수. 컴포넌트, composable, 서버 전반에서 사용되는 공통 로직.

## Key Files
| File | Description |
|------|-------------|
| `commonutils.ts` | 공통 유틸리티 — 날짜, 문자열, 숫자 처리 |
| `exportutils.ts` | 내보내기 관련 유틸리티 — GeoJSON, SALT XML 변환 |
| `maputils.ts` | 지도 관련 유틸리티 — 좌표 변환, 거리 계산 |

## For AI Agents

### Working In This Directory
- 순수 함수만 포함 — Vue/Nuxt 의존성 없음
- TypeScript로 작성, 컴포넌트/composable에서 import하여 사용

<!-- MANUAL: -->
