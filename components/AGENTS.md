<!-- Parent: ../AGENTS.md -->
<!-- Generated: 2026-06-29 | Updated: 2026-06-29 -->

# components

## Purpose
Vue 3 SFC (Single File Component) 모음. 지도 뷰, 에디터, 모달, 타임라인 등 UI 요소를 구성.

## Key Files
| File | Description |
|------|-------------|
| `MapView.vue` | 메인 지도 뷰 — maptalks 기반, 도로/노드 시각화 |
| `MapViewSigu.vue` | 시군구 단위 지도 뷰 |
| `EdgeEditor.vue` | 엣지(도로 링크) 편집 패널 |
| `SignalEditor.vue` | 신호등 편집 패널 |
| `SignalPhase.vue` | 신호 위상 편집 컴포넌트 |
| `AgentItem.vue` | 에이전트 항목 표시 |
| `AgentModal.vue` | 에이전트 생성/편집 모달 |
| `AgentStartAreaItem.vue` | 에이전트 시작 영역 항목 |
| `EventItem.vue` | 이벤트 항목 표시 |
| `EventList.vue` | 이벤트 목록 컴포넌트 |
| `EventModal.vue` | 이벤트 생성/편집 모달 |
| `ShelterItem.vue` | 대피소 항목 표시 |
| `ShelterModal.vue` | 대피소 생성/편집 모달 |
| `ConfirmModal.vue` | 확인 대화상자 모달 |
| `TimeSettingsModal.vue` | 시간 설정 모달 (시뮬레이션 시간) |
| `ScenarioTimeline.vue` | 시나리오 타임라인 뷰 |
| `NavButtons.vue` | 네비게이션 버튼 |
| `LoadingScreen.vue` | 로딩 화면 컴포넌트 |

## For AI Agents

### Working In This Directory
- Vue 3 Composition API ( `<script setup>` ) 사용
- PrimeVue 4 un-styled 컴포넌트 활용
- Composable 함수 (useMap, useNode 등)를 import하여 상태 관리
- `mapeditor/`의 매니저 클래스를 통해 지도 조작
- Pinia store에서 전역 상태 참조

<!-- MANUAL: -->
