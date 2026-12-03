<!-- Generated: 2026-06-29 | Updated: 2026-06-29 -->

# synthetic-data-modeler

## Purpose
웹 기반 교통시뮬레이션 시나리오 생성 도구 (SALT 시뮬레이터용 입력파일 생성). Nuxt 3 + Vue 3, PrimeVue, Tailwind CSS 기반으로 교차로/도로 편집, 연결 및 신호 생성, 시나리오 관리 기능을 제공하며 MySQL + MongoDB 이중 저장소 구조를 가짐.

## Key Files
| File | Description |
|------|-------------|
| `app.vue` | Main Vue entry point — Chart.js 등록, ConfirmDialog/Toast 전역 설정 |
| `nuxt.config.ts` | Nuxt 3 구성 — SSR 비활성화, PrimeVue un-styled + Aura 테마, Tailwind CSS, Pinia, runtimeConfig |
| `package.json` | 프로젝트 의존성 및 스크립트 (Nuxt 3, PrimeVue 4, maptalks, lowdb, mongoose 등) |
| `tailwind.config.js` | Tailwind CSS 설정 (nuxt.config.ts에서 인라인 정의, 여기는 레거시) |
| `tsconfig.json` | TypeScript 설정 (./.nuxt/tsconfig.json 확장) |
| `types.d.ts` | 전역 타입 선언 |
| `README.md` | 프로젝트 개요 및 개발 서버 실행 안내 |
| `CLAUDE.md` / `GEMINI.md` | AI 어시스턴트용 프로젝트 컨텍스트 |
| `AGENTS_SUMMARY.md` | 기존 AGENTS.md 문서 요약 |

## Subdirectories
| Directory | Purpose |
|-----------|---------|
| `assets/` | Static CSS 및 이미지 (base.css, font-awesome, pretendard) |
| `cmd/` | CLI 명령어 — SALT XML 변환, 시군구 필터링 등 (see `cmd/AGENTS.md`) |
| `components/` | Vue SFC 컴포넌트 — MapView, SignalEditor, EventModal 등 18개 (see `components/AGENTS.md`) |
| `composables/` | Vue 3 composables — useMap, useEdge, useAgent 등 15개 (see `composables/AGENTS.md`) |
| `connection_generator/` | 연결 생성기 스크립트 및 타입 (see `connection_generator/AGENTS.md`) |
| `connector__/` | CLI Import/Export 도구 — SALT 입력파일 생성 (see `connector__/AGENTS.md`) |
| `doc/` | 문서 파일 (cli.md, description.md) |
| `layouts/` | Nuxt 레이아웃 — default.vue, mylayout.vue |
| `mapeditor/` | 코어 맵 편집 엔진 — OOP 매니저 클래스 패턴 (see `mapeditor/AGENTS.md`) |
| `middleware/` | Nuxt 페이지 미들웨어 — admin, user-only (see `middleware/AGENTS.md`) |
| `pages/` | Nuxt auto-routes — maps, scenarios, scenario_events 등 (see `pages/AGENTS.md`) |
| `plugins/` | Nuxt 플러그인 — auth, eventbus, fontawesome, logger (see `plugins/AGENTS.md`) |
| `presets/` | PrimeVue Aura/Lara 테마 커스터마이징 (see `presets/AGENTS.md`) |
| `public/` | 정적 에셋 — favicon.ico, car.png |
| `server/` | Nuxt 서버 — API routes, middleware, services, models (see `server/AGENTS.md`) |
| `service/` | 서비스 유틸리티 (현재 미사용) |
| `signal_generator/` | 신호 생성기 스크립트 및 타입 (see `signal_generator/AGENTS.md`) |
| `store/` | Pinia 스토어 — auth, project, signal (see `store/AGENTS.md`) |
| `test/` | 테스트 스크립트 (app.js, app2.js, app3.js) |
| `utils/` | 공유 유틸리티 — commonutils, exportutils, maputils (see `utils/AGENTS.md`) |
| `volume/` | 런타임 데이터 저장소 — LowDB JSON, 시나리오/이벤트 데이터 (see `volume/AGENTS.md`) |

## For AI Agents

### Working In This Directory
- Nuxt 3 SSR 비활성화 (`ssr: false`) — 모든 렌더링은 클라이언트 사이드
- PrimeVue 4 un-styled 모드 + Aura 커스텀 테마 사용 (`presets/aura/`)
- Tailwind CSS + `tailwindcss-primeui` 플러그인으로 PrimeVue 스타일링
- 모든 환경변수는 `runtimeConfig`를 통해 접근 (public/private 분리)
- `nuxt-file-storage` 모듈 사용 — `.env`의 `mount` 경로 설정 필요
- Nitro 플러그인: `server/plugins/lowdb.ts`에서 LowDB 초기화

### Common Patterns
- Composables: `use*` prefix (Vue 3 pattern)
- Server API: Nuxt file-based routing (`server/api/resource/[id].ts`)
- MongoDB models via Mongoose in `server/models__/mongoose/`
- LowDB flat-file DB for project-scenario data with `BaseDb` inheritance
- PrimeVue components with custom Aura theme in `presets/`
- `.vue__` suffix = backup/archive files (e.g. `db.json__`, `projects.json__`)

### Anti-Patterns
- `cmd/old/` directory = deprecated CLI commands, DO NOT modify
- `.vue__` or `.json__` files = backups, never edit these
- `mapeditor/` uses class-based managers, NOT composables pattern
- `connector__/` scripts are standalone, DO NOT import from Nuxt server code

### Commands
```bash
npm run dev        # Dev server on :3000
npm run build      # Production build → .output/
npm run preview    # Preview production build
```

## Dependencies

### External
- Nuxt 3 — Vue 3 framework (SSR disabled)
- Vue 3 + Vue Router — SPA framework
- PrimeVue 4 — UI component library (unstyled + Aura theme)
- Tailwind CSS + tailwindcss-primeui — styling
- maptalks — 지도 시각화 엔진
- Pinia — 상태 관리
- lowdb — 로컬 JSON 파일 DB (시나리오/그룹 데이터)
- mongoose — MongoDB ODM (사용자 인증)
- knex + mysql2 — MySQL RDBMS (교통 데이터)
- jsonwebtoken + bcryptjs — 인증
- chart.js + vue-chartjs — 차트 시각화
- @turf/turf — GIS 공간 연산
- FontAwesome — 아이콘
- mitt — 이벤트 버스
- jszip, unzipper, shapefile — 파일 처리

### Internal
- `mapeditor/` — 매니저 클래스들이 UI 컴포넌트와 연결
- `connector__/` — 독립형 CLI, Nuxt 서버와 별도
- `server/services/lowdb/` — 각 엔티티별 Db 클래스가 BaseDb 상속
- `store/` — Pinia 스토어가 composables와 API 레이어 연결

<!-- MANUAL: -->
<!--
## NOTES
- `dist/` is a symlink to `.output/public/`
- Build output in `.output/` — copy entire directory for deployment (node_modules has many files)
- `volume/` contains project data; UUID dirs = individual projects
- MongoDB: auth + some data. MySQL: main traffic data. LowDB: scenario/group data.
- Map data: GeoJSON format, sigungu (행정구) and dong (행정동) boundaries available
-->

<!-- MANUAL: Original PROJECT KNOWLEDGE BASE (preserved below) -->

## DATABASE STRUCTURE
### MongoDB (server/models/mongoose/)
- User authentication data
- Some project metadata

### LowDB (server/services/lowdb/)
- Projects and scenarios
- Scenario groups
- Agents and agent start areas
- Event areas
- Shelters
- Road data

## API ENDPOINTS SUMMARY
```
server/api/
├── agents/                    # Agent management
├── agentstartareas/           # Agent start areas
├── connections/               # Connection data
├── edges/                     # Edge data
├── envs/                      # Environment data
├── eventareas/                # Event areas
├── export/                    # Export functionality
├── files/                     # File operations
├── maps/                      # Map data
├── nodes/                     # Node data
├── projects/                  # Project management
├── roads/                     # Road data
├── scenariogroups/            # Scenario group management
├── signals/                   # Signal data
└── user/                      # User management
```
