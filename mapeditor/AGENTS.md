<!-- Parent: ../AGENTS.md -->
<!-- Generated: 2026-06-29 | Updated: 2026-06-29 -->

# mapeditor

## Purpose
교통시뮬레이션 지도 편집 핵심 엔진. OOP 기반 매니저 클래스 패턴으로 지도 요소(노드, 링크, 정션, 레인)를 관리.

## STRUCTURE
```
mapeditor/
├── map.manager.ts          # maptalks 맵 초기화, 타일 레이어, 벡터 레이어
├── map.manager.sigu.ts     # 시군구 단위 맵 매니저
├── link.manager.ts         # 링크(도로) 관리
├── node.manager.ts         # 노드(교차로) 관리
├── junction.manager.ts     # 정션(신호제어) 관리
├── lane.manager.ts         # 레인 관리
├── event.manager.ts        # 이벤트 영역 관리
├── conn.generator.ts       # 연결 정보 생성
├── connection.utils.ts     # 연결 관련 유틸리티
├── edge.utils.ts           # 엣지 처리 유틸리티
├── geo.utils.ts            # GeoJSON 처리 유틸리티
├── map.utils.ts            # 맵 관련 유틸리티
├── junction.ts             # 정션 타입/상수 정의
├── events.ts               # 이벤트 타입 정의
├── options.ts              # 맵 옵션
├── symbols.ts              # 심볼 정의
├── repo/                   # Pinia 스토어 (conn/signal)
└── expr/                   # 수식/표현 관련 (미사용 가능성)
```

## WHERE TO LOOK
| Task | Location | Notes |
|------|----------|-------|
| 맵 초기화 | `map.manager.ts` | VWorld 타일, 벡터 레이어 설정 |
| 도로 편집 | `link.manager.ts` | LinkManager 클래스 |
| 노드 편집 | `node.manager.ts` | NodeManager 클래스 |
| 신호 편집 | `junction.manager.ts` | JunctionManager 클래스 |
| 레인 편집 | `lane.manager.ts` | LaneManager 클래스 |
| 이벤트 편집 | `event.manager.ts` | EventManager 클래스 |
| 연결 생성 | `conn.generator.ts` | ConnectionManager 사용 |
| 저장소 | `repo/` | Pinia store for connections/signals |

## Subdirectories
| Directory | Purpose |
|-----------|---------|
| `expr/` | 수식/표현 관련 (현재 미사용 가능성) (see `expr/AGENTS.md`) |
| `repo/` | Pinia 스토어 — connection/signal 저장소 (see `repo/AGENTS.md`) |

## For AI Agents

### Working In This Directory
- 매니저 클래스 패턴: `{Entity}Manager` 클래스
- 함수형 매니저도 존재: `ConnectionManager()` 함수 호출 형태
- maptalks.VectorLayer로 지오메트리 레이어 관리
- GeoJSON 기반 데이터 처리

### Common Patterns
- `CustomTileLayer` extends `maptalks.TileLayer` — VWorld 줌 제한 처리
- Junction 타입 상수: `junction.ts`에 정의
- repo/: Pinia store들을 통해 Vue 컴포넌트와 연결

### Anti-Patterns
- 컴포저블 패턴 사용 금지 — 클래스 기반 매니저만 사용
- Nuxt 의존성 import 금지 — mapeditor는 프레임워크 독립적
- `expr/` 디렉토리 — 수정 전 사용 여부 확인 필요

## Dependencies

### External
- `maptalks` — 지도 시각화 엔진
- `@turf/turf` — GIS 공간 연산

### Internal
- `store/` — Pinia stores에서 mapeditor 데이터 참조
