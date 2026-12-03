<!-- Parent: ../AGENTS.md -->
<!-- Generated: 2026-06-29 | Updated: 2026-06-29 -->

# api

## Purpose
Nuxt 파일 기반 API 엔드포인트. 각 파일이 HTTP 메서드와 URL 경로에 매핑되어 RESTful API 제공.

## Key Files
| File | Method | Description |
|------|--------|-------------|
| `dong.ts` | GET | 행정동 데이터 조회 |
| `sigungu.ts` | GET | 시군구 데이터 조회 |
| `files.ts` | GET | 파일 업로드/다운로드 |
| `agents/index.get.ts` / `.post.ts` / `.delete.ts` | GET/POST/DELETE | 에이전트 CRUD |
| `agentstartareas/index.get.ts` / `.post.ts` / `.put.ts` | GET/POST/PUT | 에이전트 시작 영역 CRUD |
| `connections/index.post.ts` / `generate.post.ts` | POST | 연결 데이터 생성 |
| `edges/index.get.ts` | GET | 엣지 데이터 조회 |
| `eventareas/index.get.ts` / `.post.ts` / `.put.ts` | GET/POST/PUT | 이벤트 영역 CRUD |
| `export/index.post.ts` | POST | 데이터 내보내기 |
| `nodes/index.get.ts` / `.post.ts` | GET/POST | 노드 CRUD |
| `scenarios/index.get.ts` / `.post.ts` / `.put.ts` | GET/POST/PUT | 시나리오 CRUD |
| `scenarioevents/index.get.ts` / `.post.ts` | GET/POST | 시나리오 이벤트 CRUD |
| `shelters/index.get.ts` / `.post.ts` / `.put.ts` / `.delete.ts` | GET/POST/PUT/DELETE | 대피소 CRUD |
| `user/login.post.ts` / `logout.get.ts` / `token.get.ts` / `users.get.ts` | POST/GET | 사용자 인증 및 관리 |
| `__maps/index.get.ts` / `.post.ts` | GET/POST | 맵 데이터 (레거시) |
| `__roads/index.get.ts` / `.post.ts` / `.put.ts` / `.delete.ts` | GET/POST/PUT/DELETE | 도로 데이터 (레거시) |

## For AI Agents

### Working In This Directory
- Nuxt 파일 기반 라우팅: `server/api/resource/index.get.ts` → `GET /api/resource`
- `defineEventHandler()`로 핸들러 정의
- 서비스 레이어 (`server/services/`)를 통해 비즈니스 로직 호출
- `__` 접두사 파일 = 레거시/백업 엔드포인트

<!-- MANUAL: -->
