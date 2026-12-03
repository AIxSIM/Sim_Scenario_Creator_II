<!-- Parent: ../AGENTS.md -->
<!-- Generated: 2026-06-29 | Updated: 2026-06-29 -->

# composables

## Purpose
Vue 3 컴포저블 함수 모음. 재사용 가능한 상태 로직을 캡슐화하여 컴포넌트에서 활용.

## Key Files
| File | Description |
|------|-------------|
| `useMap.ts` | maptalks 맵 인스턴스 생성 및 제어 |
| `useNode.ts` | 노드(교차로) CRUD 및 상태 관리 |
| `useEdge.ts` | 엣지(도로 링크) CRUD 및 상태 관리 |
| `useAgent.ts` | 에이전트 CRUD 및 상태 관리 |
| `useEvent.ts` | 이벤트 CRUD 및 상태 관리 |
| `useShelter.ts` | 대피소 CRUD 및 상태 관리 |
| `useDong.ts` | 행정동 데이터 로드 및 필터 |
| `useLayerVisibility.ts` | 지도 레이어 가시성 토글 관리 |
| `useLoading.ts` | 로딩 상태 관리 |
| `useMapContextMenu.ts` | 지도 컨텍스트 메뉴 표시 및 동작 |
| `usePathValidation.ts` | 경로 유효성 검사 |
| `usePersistence.ts` | 데이터 영속성 (로컬 저장소) |
| `useProjectSettings.ts` | 프로젝트 설정 관리 |
| `useScenarioExport.ts` | 시나리오 내보내기 |
| `useValidationUI.ts` | UI 검증 상태 관리 |

## For AI Agents

### Working In This Directory
- `use*` 네이밍 컨벤션 (Vue 3 표준)
- 내부적으로 `mapeditor/` 매니저 클래스 및 `server/api/` 호출
- 컴포넌트에서 import하여 사용

<!-- MANUAL: -->
