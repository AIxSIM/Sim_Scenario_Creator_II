<!-- Parent: ../AGENTS.md -->
<!-- Generated: 2026-06-29 | Updated: 2026-06-29 -->

# assets

## Purpose
정적 리소스 — CSS 스타일시트, 이미지, 폰트 파일. Nuxt 3의 assets 디렉토리로 빌드 시 처리됨.

## Key Files
| File | Description |
|------|-------------|
| `css/base.css` | 전역 기본 스타일 — 레이아웃, 폰트, 색상 변수 |
| `css/font-awesome.min.css` | Font Awesome 4.7 아이콘 폰트 (레거시) |
| `css/pretendard.css` | Pretendard 폰트 패밀리 선언 |
| `tailwind/main.css` | Tailwind CSS 커스텀 레이어 및 유틸리티 |

## Subdirectories
| Directory | Purpose |
|-----------|---------|
| `css/` | CSS 스타일시트 (base, font-awesome, pretendard) |
| `tailwind/` | Tailwind CSS 커스텀 설정 |

## For AI Agents

### Working In This Directory
- CSS 파일은 `nuxt.config.ts`의 `css[]` 배열 또는 컴포넌트에서 직접 import
- `base.css`는 `app.vue`에서 `@import`로 로드
- `pretendard.css`는 현재 사용 안 함 (주석 처리)
- Tailwind 설정은 `nuxt.config.ts`에서 인라인 정의

<!-- MANUAL: -->
