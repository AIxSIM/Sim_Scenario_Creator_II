<!-- Parent: ../AGENTS.md -->
<!-- Generated: 2026-06-29 | Updated: 2026-06-29 -->

# presets

## Purpose
PrimeVue 4 테마 프리셋. PrimeVue un-styled 모드에서 사용되는 Aura 및 Lara 테마의 커스텀 스타일 정의.

## Key Files
| File | Description |
|------|-------------|
| `aura/index.js` | Aura 테마 메인 인덱스 — 전체 컴포넌트 스타일 innerHTML로 export |
| `aura/global.js` | Aura 테마 전역 스타일 (CSS 변수, 폰트, 공통 스타일) |
| `lara/index.js` | Lara 테마 메인 인덱스 |
| `lara/global.js` | Lara 테마 전역 스타일 |

## Subdirectories
| Directory | Purpose |
|-----------|---------|
| `aura/` | Aura 테마 — 80+ PrimeVue 컴포넌트별 스타일 프리셋 |
| `lara/` | Lara 테마 — 80+ PrimeVue 컴포넌트별 스타일 프리셋 |

## For AI Agents

### Working In This Directory
- 각 컴포넌트 디렉토리 (`aura/button/`, `aura/dialog/` 등)는 해당 컴포넌트의 스타일 객체를 `index.js`로 export
- `nuxt.config.ts`에서 `importPT: { as: "Aura", from: "./presets/aura/" }`로 설정
- 각 프리셋 파일은 PrimeVue 4의 `unstyled: true` 모드에서 작동
- `aura.zip` / `lara.zip`은 압축된 원본 배포본

<!-- MANUAL: -->
