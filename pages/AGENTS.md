<!-- Parent: ../AGENTS.md -->
<!-- Generated: 2026-06-29 | Updated: 2026-06-29 -->

# pages

## Purpose
Nuxt 3 페이지 컴포넌트. 파일 기반 라우팅으로 각 URL에 매핑되는 뷰.

## Key Files
| File | Description |
|------|-------------|
| `index.vue` | 메인 페이지 — 프로젝트 대시보드 |
| `login.vue` | 로그인 페이지 |
| `logout.vue` | 로그아웃 처리 |
| `about.vue` | 정보/소개 페이지 |

## Subdirectories
| Directory | Purpose |
|-----------|---------|
| `maps/` | 맵 편집 페이지 (see `maps/AGENTS.md`) |
| `scenarios/` | 시나리오 관리 페이지 (see `scenarios/AGENTS.md`) |
| `scenario_events/` | 시나리오 이벤트 페이지 (see `scenario_events/AGENTS.md`) |
| `projects_xx/` | 프로젝트 관리 페이지 (백업/보관됨) |
| `scenarios_xx/` | 시나리오 관리 페이지 (백업/보관됨) |

## For AI Agents

### Working In This Directory
- Nuxt 3 파일 기반 라우팅 — 파일명이 URL 경로 결정
- `definePageMeta()`로 메타데이터 및 미들웨어 설정
- 컴포넌트 및 컴포저블 import하여 페이지 구성

<!-- MANUAL: -->
