# 컨텍스트 노트

## 2026-10-27 Agent 내보내기 전용 폴리곤 링크 필터

- 공용 `filterLineStringsInPolygon`은 기존 호출자가 객체 좌표를 전달한다는 전제를 유지한다. Agent 내보내기는 Turf가 생성한 GeoJSON 숫자 좌표를 사용하므로 이 함수를 재사용하지 않는다.
- `filterLinksWithinPolygon`은 GeoJSON `Feature<LineString>`과 `Feature<MultiLineString>`을 처리하며, 모든 세그먼트가 영역에 완전히 포함될 때만 링크를 선택한다. 기존 `filterLineStringsInPolygon`의 `booleanWithin` 의미를 유지한다.
- 내부 `LineString`과 모든 세그먼트가 내부인 `MultiLineString`만 선택되고, 폴리곤을 교차하는 LineString 및 세그먼트 하나라도 외부인 MultiLineString은 제외됨을 확인했다. `git diff --check`와 `npm run build`가 통과했고, 빌드에는 기존 Tailwind 설정 직렬화, Browserslist, FontAwesome 웹폰트 경로 및 청크 크기 경고만 출력됐다.

## 2026-10-27 Agent 내보내기 다각형 좌표 정규화

- Agent 영역 좌표는 `[[{ x, y }, ...]]` 형태로 저장될 수 있다. 기존 정규화 함수는 중첩된 배열 좌표만 첫 링으로 인식해 이 입력을 빈 배열로 변환했다.
- 첫 링의 첫 항목이 배열 또는 객체이면 중첩 링으로 인식한다. 평면 배열 좌표 `[[x, y], ...]`와 평면 객체 좌표 `[{ x, y }, ...]`는 기존처럼 유지한다.
- `findLinks`는 Turf 폴리곤 생성 전에 닫힌 링의 최소 길이 네 개를 확인해 잘못된 영역을 명시적으로 거부한다.
- 제공된 입력은 `[x, y]` 형식의 닫힌 5개 좌표로 변환됐고, `npm run build`도 통과했다. 빌드에는 기존 Tailwind 설정 직렬화, Browserslist, FontAwesome 웹폰트 경로 및 청크 크기 경고만 출력됐다.

## 2026-10-22 예외사건 추가 중 기존 Circle 이동 방지

- 예외사건 추가 모드에서 `updateEventAreaDraggable`과 `addEventArea`가 기존 Geometry의 `draggable`을 활성화하고 있었다. 지도 `mousedown`으로 새 원을 그리는 동안 기존 Circle이 먼저 드래그되어, `dragend`에서 기존 이벤트의 중심 좌표가 저장되는 문제다.
- 추가 모드에서는 링크가 아닌 기존 이벤트도 드래그할 수 없게 하고, 추가 모드가 아닐 때의 기존 드래그 편집 동작은 유지한다.
- `git diff --check`와 `npm run build`가 통과했다. 빌드에는 기존 Tailwind 설정 직렬화, Browserslist, FontAwesome 웹폰트 경로 및 청크 크기 경고만 출력됐다.
- 일반 `draggable`은 항상 꺼서 새 Circle을 포함한 모든 이벤트가 기본 상태에서 이동하지 않게 한다. `editable: true`와 Ctrl+클릭·더블클릭의 `startEdit()` 경로는 유지하므로 편집 모드에서만 Geometry 편집 핸들로 위치를 변경할 수 있다.
- `git diff --check`와 `npm run build`가 다시 통과했다. 빌드 경고는 기존 Tailwind 설정, Browserslist, FontAwesome 웹폰트 경로 및 청크 크기 관련 항목뿐이다.
- `MapView`의 기존 ESC 처리에서 이벤트 레이어의 편집 상태를 먼저 종료한다. 편집 중인 Geometry가 없을 때만 기존 활성 모드 종료를 실행해 기존 단축키 동작을 보존한다.
- `git diff --check`와 `npm run build`가 통과했다. 빌드 경고는 기존 Tailwind 설정, Browserslist, FontAwesome 웹폰트 경로 및 청크 크기 관련 항목뿐이다.
- 시나리오 종료는 이전에 `router.back()`만 호출해 Pinia `eventId`가 남아 있었다. 재진입 후 같은 트랙을 선택하면 같은 값 재할당이라 eventId watch 기반 레이어 초기화가 실행되지 않는다.
- 종료 직전에 `clearEventId()`를 호출해 재진입 뒤 트랙 선택이 항상 `null → eventId` 변경이 되게 한다.
- `git diff --check`와 `npm run build`가 통과했다. 빌드 경고는 기존 Tailwind 설정, Browserslist, FontAwesome 웹폰트 경로 및 청크 크기 관련 항목뿐이다.
- 뷰포트 동기화는 제거 전의 `existingIds`를 사용해 제거된 Geometry도 이미 존재하는 것으로 판단했다. 서버 응답에 있는 추가 링크가 같은 동기화에서 재추가되지 않아, 다음 줌에서만 다시 보이는 현상이 발생한다.
- 제거 직후 레이어에 실제로 남아 있는 Geometry의 LINK_ID만 집계해 재추가 여부를 판단한다.
- `git diff --check`와 `npm run build`가 통과했다. 빌드 경고는 기존 Tailwind 설정, Browserslist, FontAwesome 웹폰트 경로 및 청크 크기 관련 항목뿐이다.
- `useEdgeSelection`은 편집기에 `getProperties()` 결과만 전달해 geometry를 잃는다. `usePersistence`가 지도 레이어에서 같은 링크를 다시 찾지 못하면 `geometry: null`을 서버에 저장한다.
- 편집 시작 시점에 선택된 Geometry를 GeoJSON으로 스냅샷하고 속성과 함께 전달한다. 저장 시 해당 스냅샷을 Feature geometry로 사용하고, geometry가 속성에 섞여 저장되지 않게 분리한다.
- `git diff --check`와 `npm run build`가 통과했다. 빌드 경고는 기존 Tailwind 설정, Browserslist, FontAwesome 웹폰트 경로 및 청크 크기 관련 항목뿐이다.

## 2026-10-13 TSS XML 다중 파일 병합

- 계획. `config.dataPath/map_xml/tsss` 바로 아래의 `.xml` 파일을 파일명 오름차순으로 읽고, 첫 파일의 XML 선언과 `<trafficSignalSystem>` 루트 속성은 보존한다. 각 파일의 본문만 합친 뒤 기존 시나리오 `tss.json` 대체 규칙을 적용한다.
- 빈 디렉터리와 올바른 `<trafficSignalSystem>…</trafficSignalSystem>` 구조가 아닌 파일은 병합하지 않고 명확한 오류를 반환한다.
- `git diff --check`와 `npm run build`가 통과했다. 빌드에는 기존 Tailwind 설정, Browserslist, FontAwesome 웹폰트 경로 및 청크 크기 경고만 출력됐다.

## 2026-10-13 연결 XML 다중 파일 병합

- 계획. `config.dataPath/map_xml/connections` 바로 아래의 `.xml` 파일을 파일명 오름차순으로 읽고, 첫 파일의 XML 선언과 `<connections>` 루트 속성은 보존한다. 각 파일의 `<connections>` 본문만 합친 뒤 기존 시나리오 `connections.json` 대체 규칙을 적용한다.
- 빈 디렉터리와 올바른 `<connections>…</connections>` 구조가 아닌 파일은 병합하지 않고 명확한 오류를 반환한다.
- `git diff --check`와 `npm run build`가 통과했다. 빌드에는 기존 Tailwind 설정, Browserslist, FontAwesome 웹폰트 경로 및 청크 크기 경고만 출력됐다.

## 2026-10-13 링크 XML 다중 파일 병합

- 계획. `config.dataPath/map_xml/links` 바로 아래의 `.xml` 파일을 파일명 오름차순으로 읽고, 첫 파일의 XML 선언과 `<edges>` 루트 속성은 보존한다. 각 파일의 `<edges>` 본문만 합친 뒤 기존 시나리오 `edges.json` 대체 규칙을 적용한다.
- 빈 디렉터리와 올바른 `<edges>…</edges>` 구조가 아닌 파일은 병합하지 않고 명확한 오류를 반환한다.
- `git diff --check`와 `npm run build`가 통과했다. 빌드에는 기존 Tailwind 설정, Browserslist, FontAwesome 웹폰트 경로 및 청크 크기 경고만 출력됐다.

## 2026-10-13 노드 XML 다중 파일 병합

- 계획. `config.dataPath/nodes` 바로 아래의 `.xml` 파일을 파일명 오름차순으로 읽고, 첫 파일의 XML 선언과 `<nodes>` 루트 속성은 보존한다. 각 파일의 `<nodes>` 본문만 합친 뒤 기존 시나리오 `nodes.json` 대체 규칙을 적용한다.
- 빈 디렉터리와 올바른 `<nodes>…</nodes>` 구조가 아닌 파일은 병합하지 않고 명확한 오류를 반환한다.
- `git diff --check`와 `npm run build`가 통과했다. 빌드에는 기존 Tailwind 설정, Browserslist, FontAwesome 웹폰트 경로 및 청크 크기 경고만 출력됐다.

## 2026-10-13 대피소 종료 링크 검색

- 계획. 종료 유형이 `shelter`이면 저장된 `agent.end.center`를 중심으로 반경 100m의 원형 영역을 구성해 기존 `findLinks`의 원형 검색 로직을 재사용한다. 종료 유형이 `area`인 기존 영역 검색은 유지한다.
- `merge_agent.ts`의 두 조건은 모두 `shelter`를 검사하고 있어 주석이 있는 분기가 도달 불가능하다. 주석이 요구한 조건을 첫 번째 `shelter` 분기에 반영한다.
- `git diff --check`와 `npm run build`가 통과했다. 빌드에서는 기존 Tailwind 설정 직렬화, Browserslist, FontAwesome 웹폰트 경로 및 청크 크기 경고만 출력됐다.

## 2026-10-12 시나리오 목록 프런트엔드 페이지네이션

- 계획. 서버 API는 전체 시나리오 배열을 유지한다. 목록 페이지에서 `created` 기준 내림차순 정렬, 로컬 검색, 10개 단위 슬라이싱을 순서대로 적용한다.
- 검색 대상은 시나리오명, 설명, ID, 사건 유형의 표시명이다. 검색어가 바뀌거나 생성·복제·새로고침이 완료되면 첫 페이지를 표시한다. 삭제·필터링으로 현재 페이지가 범위를 벗어나면 마지막 유효 페이지로 보정한다.
- 검색과 페이지 이동은 이미 있는 목록 페이지의 버튼 스타일을 따르는 native input/button으로 구현한다. API 파라미터나 서버 페이지네이션은 추가하지 않는다.
- `sortedScenarios` → `filteredScenarios` → `pagedScenarios` 순서로 계산한다. 삭제는 현재 페이지를 유지하고 총 페이지 수가 줄었을 때만 watch가 마지막 유효 페이지로 옮긴다.
- `git diff --check`와 `npm run build`가 통과했다. 정적 UI 감사는 기존 `pages/about.vue` 144~146행의 빈 링크 3건으로 실패했다. 이번 변경 파일에는 같은 위반이 없고, 브라우저 직접 확인은 수행하지 않았다.

## 2026-10-12 링크 팝업 편집 전환

- `MapEdgeDetailPopup`의 편집 이벤트는 `useEdgeSelection.editSelectedEdge`로 전달된다. 선택된 Geometry를 지역 변수에 보관한 뒤 `closeSelectedEdge()`를 먼저 호출하고 기존 편집 함수를 실행해 팝업을 즉시 닫는다.
- `git diff --check`와 `npm run build`가 통과했다. UI 정적 감사는 기존 `pages/about.vue` 144~146행의 빈 링크 3건으로 실패했다. 브라우저 직접 확인은 수행하지 않았다.

## 2026-10-12 유턴 링크 연결정보 팝업

- 계획. 기존 `MapEdgeDetailPopup`을 유턴 연결정보의 단일 표시 소유자로 확장한다. 유턴 링크일 때만 저장된 `uturn.json`을 조회하고 출발·도착 링크 ID 및 각 차로 수를 표시한다.
- 유턴 저장 형식은 `{ linkId, lanes, targetLinkId, targetLanes }`이다. 팝업이 선택 링크의 `LINK_ID`와 `linkId`를 비교해 해당 연결만 표시한다.
- 기존 `MapView`가 시나리오 ID와 이벤트 ID를 보유하므로 팝업에 props로 전달한다. 별도 상태 저장소나 API는 만들지 않는다.
- 팝업은 유턴 링크일 때만 유턴 설정 API를 호출하며, 선택 변경 후 늦게 도착한 이전 요청은 요청 순서 검사로 무시한다. 저장된 연결이 없거나 조회에 실패하면 빈 상태 문구를 표시한다.
- `git diff --check`와 `npm run build`가 통과했다. UI 정적 감사는 기존 `pages/about.vue` 144~146행의 빈 링크 3건으로 실패했다. 이번 변경 파일에는 같은 위반이 없다. 브라우저 직접 확인은 수행하지 않았다.

## 2026-10-12 링크 초기화 레이블 제거

- 계획. `initEdge`의 초기화 경로를 확인하고 공통 심볼 기본값을 수정한 뒤 실제 maptalks Geometry의 상태 전환과 빌드로 검증한다.
- `MapView.initEdge`는 `handleEdgeDelete` → `useEdge.removeUpdatedFlag` → `removeUpdatedEdgeFlag` → `applyEdgeVisualState`를 호출한다.
- maptalks의 `updateSymbol`은 기존 심볼과 새 값을 병합한다. 기본 심볼에 `textName`이 없어 색상만 복원되고 이전 레이블이 남는다. 공통 기본 심볼에 빈 `textName`을 지정해 모든 상태 해제 경로에 적용한다.
- 실제 maptalks `LineString`과 변경된 composable로 원본 속성 유무에 따른 수정 초기화, 차단 해제, 유턴→일방통행 전환의 레이블 제거를 확인했다. `git diff --check`와 `npm run build`도 통과했다. 브라우저 직접 확인은 수행하지 않았다.
- UI 정적 감사는 기존 `pages/about.vue` 144~146행의 빈 링크 3건으로 실패했다. 요청 범위 밖의 코드이므로 수정하지 않았다. 결과는 `/tmp/synthetic-data-modeler-edge-label-ui-audit.json`에 기록했다.

## 2026-10-12 Agent CSV 내보내기

- export API는 `mergeAgent`의 `outputPath` 인수로 `output` 디렉터리를 전달한다. CSV 두 파일은 이 디렉터리에 저장한다.
- `agents` 전체를 처리한다. TAZ 파일은 시작·도착 영역 ID별로 링크 ID를 한 행에 공백으로 연결하고, 같은 영역은 한 번만 출력한다. OD 파일은 agent당 한 행을 기록한다.
- 저장된 `startTime`, `endTime`은 `09:00` 형식이므로 숫자만 추출하고 4자리면 초 `00`을 덧붙여 `090000` 형식으로 출력한다.
- `git diff --check`와 `npm run build`가 통과했다. 프로덕션 빌드는 기존 Tailwind 직렬화, 오래된 Browserslist, FontAwesome 경로, 청크 크기 경고를 출력했다.

## 2026-10-12 OD 시각 초 변환

- 기존 `formatTime`은 유지하고 `timeToSeconds`에서 그 결과를 `HHmmss`로 읽어 자정 기준 초로 변환한다. 예를 들어 `09:00`은 `32400`이다.
- `git diff --check`와 `npm run build`가 통과했다. 빌드의 기존 설정·에셋 경고는 이전과 동일하다.

## 2026-10-12 날짜 포함 Agent 시간 처리

- agent 시간 값이 `2026-09-15T09:00` 형식일 수 있어 `timeToSeconds`에서 `T` 뒤의 시각 부분만 `formatTime`에 전달한다. 날짜는 계산에 포함하지 않는다.
- `git diff --check`와 `npm run build`가 통과했다.

## 2026-09-17 유턴 미리보기 상태 뷰포트 유지

- 유턴 모드의 클릭 토글 상태는 저장된 `uturn.json` 목록과 별도의 미리보기 `Set`으로 관리한다.
- 뷰포트 동기화가 서버 저장 목록을 다시 조회해도 미리보기 `Set`이 있으면 그것을 우선 적용해 완료 전 링크 색상이 사라지지 않게 한다.
- 새 유턴 선택은 클릭 시점의 반대 링크와 차선 메타데이터를 보관하고, 저장 직전에는 현재 뷰포트 기준 반대 링크 인덱스를 다시 만든다.
- 유턴 모드 종료 시 미리보기 상태를 비워 서버에 저장된 목록으로 다시 표시한다.
- `git diff --check`와 `npm run build`가 통과했다. 기존 Tailwind 설정, Browserslist, FontAwesome 웹폰트 경로 및 청크 크기 경고만 출력됐다.

## 2026-09-17 폴리곤 시작점 완료 핸들

- 폴리곤 첫 꼭짓점에는 지도 확대 수준과 무관하게 28px로 보이는 빨간 원형 `Marker`를 표시한다.
- 세 꼭짓점 이상을 만든 뒤 핸들을 클릭하면 기존 시작점 근처 클릭과 동일하게 좌표를 닫아 폴리곤을 생성한다.
- 핸들의 클릭 이벤트는 지도 클릭으로 중복 처리되지 않도록 전파를 중지하며, 미리보기 정리 시 핸들도 제거한다.
- `git diff --check`와 `npm run build`가 통과했다. 기존 Tailwind 설정, Browserslist, FontAwesome 웹폰트 경로 및 청크 크기 경고만 출력됐다.

## 2026-09-09 XML 도로망 공간 인덱스 사전 초기화

- 운영 지도 데이터 모드는 사용자 요청에 따라 `MAP_MODE=xml`로 지정한다.
- 첫 지도 요청 지연을 없애기 위해 링크와 노드의 기존 R-tree 캐시를 Nitro 플러그인 기동 단계에서 미리 생성한다.
- 초기화 전체 소요 시간은 기존 `logger.info`를 통해 서버 콘솔에 밀리초 단위로 기록한다.
- `git diff --check`와 `npm run build`가 통과했다. 기존 Tailwind, Browserslist, FontAwesome 및 청크 크기 경고만 출력됐다.

## 2026-08-25 이벤트 반지름 소수점 저장

- radius 저장 정밀도는 소수점 둘째 자리이며 셋째 자리에서 반올림한다.
- EventModal의 number input은 `step=0.01`로 변경하고 기존 최소 반지름 1m 제한은 유지한다.
- 클라이언트에서는 수정 이벤트 상태, Geometry properties, API payload에 같은 반올림 함수를 사용한다.
- 외부 API 호출도 같은 결과를 저장하도록 eventareas POST·PUT에서 radius를 다시 반올림한다.
- 작업 전부터 수정되어 있던 `composables/useNode.ts`는 이번 변경에서 건드리지 않는다.
- 반올림 검증 결과 `1.005 → 1.01`, `12.344 → 12.34`, `12.345 → 12.35`로 계산됐다.
- `git diff --check`와 `npm run build`가 통과했다. 기존 Tailwind, Browserslist, FontAwesome 및 청크 크기 경고만 출력됐다.

## 2026-08-25 원형 이벤트 Geometry 반지름 동기화

- `saveEvent`는 수정된 이벤트를 `eventList`에 반영한 뒤 `updateEvent`와 API 저장을 호출한다.
- 기존 `updateEvent`는 Geometry의 symbol과 properties만 갱신해 실제 `maptalks.Circle` 크기는 바뀌지 않았다.
- 원형 이벤트에서는 애니메이션을 중지한 뒤 현재 Geometry 반지름과 수정값이 다를 때만 `setRadius(nEvent.radius)`를 호출하고 기존 symbol·properties·애니메이션 갱신을 유지한다.
- 작업 전부터 수정되어 있던 `composables/useNode.ts`는 이번 변경에서 건드리지 않는다.
- maptalks 직접 검증에서 Circle 반지름이 100에서 250으로 갱신되는 것을 확인했다.
- `git diff --check`와 `npm run build`가 통과했다. 기존 Tailwind, Browserslist, FontAwesome 및 청크 크기 경고만 출력됐다.

## 2026-08-25 원형 이벤트 반지름 입력

- `event.radius`는 기존 `EventInfo`와 저장 payload에서 미터 단위 숫자로 사용한다.
- `EventModal`의 nested event 객체가 이미 다른 필드에도 직접 바인딩되므로 반지름도 `v-model.number`로 연결한다.
- 반지름 필드는 `event.eventAreaType === 'circle'`일 때만 표시하고 `min=1`, `step=1`, `required`를 적용한다.
- 작업 전부터 수정되어 있던 `composables/useNode.ts`는 이번 변경에서 건드리지 않는다.
- `git diff --check`와 `npm run build`가 통과했다. 기존 Tailwind, Browserslist, FontAwesome 및 청크 크기 경고만 출력됐다.

## 2026-08-25 지도 데이터 all 모드

- `MAP_MODE=all`은 GeoJSON과 XML을 하나의 R-tree에 병합해 extent 검색에 사용한다.
- 기존 기본 데이터와의 호환성을 위해 GeoJSON source를 먼저 처리하고, 동일한 `LINK_ID` 또는 `NODE_ID`의 XML feature는 제외한다.
- `json`과 `xml`의 기존 단일 source 동작 및 모드별 캐시는 유지한다.
- edges와 nodes가 동일한 런타임 `MAP_MODE`를 사용하므로 두 API에 같은 모드 검증과 병합 규칙을 적용한다.
- source 내부 파일명도 정렬해 같은 ID가 여러 파일에 있을 때 선택 결과가 실행마다 달라지지 않도록 했다.
- `git diff --check`와 `npm run build`가 통과했다. 기존 Tailwind, Browserslist, FontAwesome 및 청크 크기 경고만 출력됐다.
- 저장소에 `volume/data/map`과 `volume/data/map_xml` 실행 데이터가 없어 실제 API 응답 비교는 수행하지 못했다.

## 2026-08-21 connection region XML 병합

- `regions` 기본값은 요청대로 `['gijang']`이며 파일명은 `connections.gijang.xml`이다.
- region 파일 경로는 `config.mapConnectionPath`를 기준으로 생성한다.
- 모든 region 파일을 읽고 기존 `tl="nodeId"` 정규식 파싱 결과를 순서대로 합친다.
- 프로젝트별 `connections.json`에서 node 연결을 찾으면 기존처럼 XML보다 먼저 반환한다.
- `cmd/config.ts`의 기존 사용자 변경 중 `mapConnectionPath`만 이번 기능에 포함하고 `mapTssPath`는 보존한다.
- 임시 볼륨의 `connections.gijang.xml`을 사용한 실제 API 검증에서 node `1450001200`의 연결 10개가 기존 응답 구조로 반환됐다.
- `gijang`, `test` 두 region fixture 검증에서는 두 파일을 모두 읽고 연결 20개를 합쳤다.
- `git diff --check`와 `npm run build`가 통과했다. 기존 Tailwind, Browserslist, FontAwesome 및 청크 크기 경고만 출력됐다.

## 2026-08-21 nodes API XML 모드

- query의 `mode` 규칙은 edges API와 동일하게 `xml`만 XML을 선택하고 나머지는 JSON을 사용한다.
- GeoJSON은 `config.mapNodePath`, XML은 현재 실제 경로인 `config.dataPath/map_xml/nodes`에서 읽는다.
- XML node의 `id`, `type`, `dong_cd`를 `NODE_ID`, `NODE_TYPE`, `ADM_CD`로 매핑한다.
- XML `x`, `y`는 숫자로 변환해 GeoJSON `Point` 좌표로 사용한다.
- `server/api/edges/index.get.ts`의 기존 사용자 변경은 이번 작업에서 수정하거나 커밋하지 않는다.
- `mode`가 생략되거나 `json`, `xml` 이외의 값이면 JSON 모드로 처리한다.
- 공통 node 주변의 실제 API 검증 결과 JSON 6개, XML 9개가 반환됐고 공통 node ID는 4개였다. 두 모드 모두 `IS_TL`과 `IS_UPDATED`를 boolean으로 반환했다.
- `git diff --check`와 `npm run build`가 통과했다. 기존 Tailwind, Browserslist, FontAwesome 및 청크 크기 경고만 출력됐다.

## 2026-08-21 edges API XML 모드

- 요청 query의 `mode`를 사용하며 생략 시 기존 호환성을 위해 `json`을 기본값으로 둔다.
- GeoJSON은 기존 `config.mapLinkPath`, XML은 `config.dataPath/map_xml`에서 읽는다.
- XML edge 속성을 기존 UI가 사용하는 `LINK_ID`, `F_NODE`, `T_NODE`, `LANES`, `MAX_SPD`, `ADM_CD`, `LENGTH`로 매핑한다.
- XML `shape` 좌표는 기존 링크와 같은 GeoJSON `MultiLineString`으로 변환한다.
- JSON과 XML 트리는 서로 다른 캐시 항목에 저장한다.
- `mode`가 생략되거나 `json`, `xml` 이외의 값이면 기존 호환성을 위해 JSON 모드로 처리한다.
- 공통 링크 주변 extent의 실제 API 검증 결과 JSON 7개, XML 30개가 반환됐고 JSON 링크 7개가 모두 XML 결과에 포함됐다. 기본 mode와 잘못된 mode 결과는 JSON과 동일했다.
- `git diff --check`와 `npm run build`가 통과했다. 기존 Tailwind, Browserslist, FontAwesome 및 청크 크기 경고만 출력됐다.

## 2026-08-19 AgentModal 시간 Slider

- `AgentModal`의 기존 시작·종료 `datetime-local` 입력은 유지하고 Slider를 추가한다.
- Slider 범위와 1분 단위 step은 `EventModal.vue`의 현재 구현을 따른다.
- `MapView.vue`가 보유한 `scenario.startTime`과 `scenario.endTime`을 선택 가능 범위로 전달한다.
- `EventModal.vue`에는 기존 사용자 변경이 있으므로 이번 작업에서는 수정하지 않는다.
- 모달을 열 때 에이전트 시간이 시나리오 범위 안이면 보존하고, 유효하지 않거나 범위를 벗어나면 시나리오 전체 시간으로 초기화한다.
- `git diff --check`와 `npm run build`가 통과했다. 기존 Tailwind, Browserslist, FontAwesome 및 청크 크기 경고만 출력됐다.

## 2026-08-14 이벤트 XML 누적 초 변환

- 시나리오 시작일의 00:00을 0초로 두고 이벤트 날짜 차이마다 `86400`초를 더한다.
- 같은 날의 값은 시·분·초만 환산하므로 `09:00`은 `32400`, `14:00`은 `50400`이다.
- 달력 날짜 차이는 UTC 날짜값으로 계산해 로컬 타임존이나 일광절약시간제의 영향을 받지 않게 한다.
- `server/api/export/index.post.ts`에 기존 사용자 변경이 있으므로 이벤트·target ID 관련 변경은 보존하고 시간 변환 부분만 수정한다.
- 실제 함수 본문 검증 결과 8월 7일 `09:00 → 32400`, `14:00 → 50400`, 8월 8일 `09:00 → 118800`, 8월 9일 `00:00 → 172800`으로 계산됐다.
- `git diff --check`와 `npm run build`가 통과했다. 기존 Tailwind, Browserslist, FontAwesome 및 청크 크기 경고만 출력됐다.

## 2026-08-14 시나리오 내보내기 진행 표시

- `MapView.vue`에는 전역 `useLoading()` 상태와 `LoadingScreen`이 이미 연결되어 있으므로 새 UI 컴포넌트는 추가하지 않는다.
- `useScenarioExport.ts`에서 같은 로딩 상태를 사용해 `exportScenario` 실행 구간만 감싼다.
- 인위적인 지연은 추가하지 않고 실제 ZIP 생성 API 응답과 다운로드 처리 중에만 애니메이션을 표시한다.
- 성공과 실패 모두 로딩 상태가 남지 않도록 `finally`에서 상태와 문구를 정리한다.
- `git diff --check`와 `npm run build`가 통과했다. 기존 Tailwind, Browserslist, FontAwesome 및 청크 크기 경고만 출력됐다.

## 2026-08-13 유턴 차선 연결 확장

- 동일 차선 수는 `i→i`로 연결한다.
- source가 더 많으면 공통 차선은 같은 인덱스로 연결하고 초과 source 차선은 마지막 target 차선으로 모은다. 예를 들어 3→2는 `0→0`, `1→1`, `2→1`이다.
- target이 더 많으면 공통 차선은 같은 인덱스로 연결하고 초과 target 차선은 마지막 source 차선에서 분기한다. 예를 들어 2→4는 `0→0`, `1→1`, `1→2`, `1→3`이다.
- 이 규칙은 source와 target의 모든 차선을 최소 한 번 포함하면서 동일 인덱스를 우선한다.
- 차선 인덱스는 SALT 형식에 맞춰 0부터 시작한다.
- 직접 실행 결과 2→2는 `0→0, 1→1`, 3→2는 `0→0, 1→1, 2→1`, 2→4는 `0→0, 1→1, 1→2, 1→3`으로 생성됐다. 전체 `generateUturnEvent()`의 2→4 반환값도 네 연결과 일치했다.
- `git diff --check`와 `npm run build`가 통과했다. 기존 Tailwind, Browserslist, FontAwesome 및 청크 크기 경고만 출력됐다.

## 2026-08-13 유턴 이벤트 XML 생성

- `merge_uturn_xml.ts`는 `merge_oneway_xml.ts`와 동일하게 `getFilePaths()`와 `stat`·`readFile`을 사용해 이벤트별 JSON을 읽는다.
- 각 저장 항목은 `from=linkId`, `to=targetLinkId`로 변환한다.
- 최초 구현은 0번 차선 하나만 만들었으나 이후 차선 수 기반 동일 우선·축소 병합·확장 분기 규칙으로 확장했다.
- addoncon target의 `id`에는 순번이 아니라 현재 `event.id`를 사용한다.
- 유턴 파일이 없거나 읽을 수 없으면 기존 이벤트 export와 같이 경고 후 빈 배열을 반환한다.
- 임시 `uturn.json`으로 직접 실행한 결과 `[{'from':'1450675701','to':'1450675802','fromLane':0,'toLane':0}]` 구조가 반환됐고, 검증용 파일은 제거했다.
- `git diff --check`와 `npm run build`가 통과했다. 기존 Tailwind, Browserslist, FontAwesome 및 청크 크기 경고만 출력됐다.

## 2026-08-13 유턴 반대편 링크 저장

- 유턴 target 링크는 기존 반대편 판별과 동일하게 선택 링크의 `F_NODE`·`T_NODE`가 역순인 링크로 정한다.
- 저장 객체는 `{ linkId, lanes, targetLinkId, targetLanes }`이며 네 필드를 API에서 검증한다.
- 반대편 링크가 없는 신규 선택은 완전한 유턴 설정을 만들 수 없으므로 선택 목록에 추가하지 않는다.
- 기존 저장 항목의 target 메타데이터는 모드 재진입 시 기억해 현재 viewport 밖의 링크를 다시 저장할 때 보존한다.

- `git diff --check`와 `npm run build`가 통과했다. 기존 Tailwind, Browserslist, FontAwesome 및 청크 크기 경고만 출력됐다.
## 2026-08-13 유턴 설정 저장 및 시각화

- 유턴 저장 형식은 `selectedLinks: Array<{ linkId, lanes, targetLinkId, targetLanes }>`로 확장했으며 target 필드는 반대편 링크 정보를 나타낸다.
- 유턴 선택 상태는 `Set<string>`으로 관리하고 동일 링크를 다시 클릭하면 목록에서 제거한다.
- `useEdgeVisualState.ts`의 유턴 심볼은 주황색 강조선과 유턴 아이콘을 사용하며 다른 상태와 겹쳐도 설정 여부를 식별할 수 있도록 가장 먼저 판정한다.
- viewport 동기화와 초기 로딩 때 `refreshEdgeStates()`가 차단·일방통행에 이어 유턴 설정도 조회하도록 연결한다.
- 환경변수 추가 없이 내부 API 기본 경로 `/api/uturns`를 사용한다.
- 유턴 모드를 저장하지 않고 종료하면 서버의 기존 목록을 다시 조회해 미리보기 심볼을 복원한다. 화면 밖에 있는 기존 선택 링크의 `lanes` 값도 저장 응답에서 보존한다.
- `git diff --check`와 `npm run build`가 통과했다. Nitro 빌드 결과에 `uturns` GET·POST 라우트가 포함됐으며 기존 Tailwind, Browserslist, FontAwesome 및 청크 크기 경고만 출력됐다.

## 2026-08-13 MapView 유턴 모드

- 유턴 모드는 `useOneway.ts`와 같은 외부 edge 클릭 콜백 구조를 사용하고, `MapView.vue`의 기존 배타 모드 목록에 `uturn`을 추가한다.
- 반대편 링크는 선택 링크의 `F_NODE`와 `T_NODE`가 역순으로 일치하는 링크로 정의한다. 이는 기존 일방통행의 반대방향 판별 기준과 동일하다.
- 요청에 저장 API가 포함되지 않았으므로 선택 링크와 반대편 링크를 composable 상태로 노출하고 콘솔 및 활성 상태 UI에 출력하는 범위로 제한한다.
- `git diff --check`와 `npm run build`가 통과했다. 빌드에는 기존 Tailwind 설정 직렬화, Browserslist, FontAwesome 웹폰트 경로 및 청크 크기 경고만 출력됐다.

## 2026-08-11 EventItem ScenarioTimeline 스타일 적용

- ScenarioTimeline의 `hasScenarioTimeline` 블록은 Slider가 아니라 기준선, 양끝 점, 이벤트 구간 막대로 구성되어 있으므로 EventItem도 같은 구조를 사용한다.
- EventItem 이벤트 필드는 `startTime`·`endTime`이 아니라 `startDateTime`·`endDateTime`이므로 위치 계산 시 해당 필드를 사용한다.
- 기존 EventModal 사용자 변경은 계속 수정·커밋 대상에서 제외한다.
- `git diff --check`와 `npm run build`가 통과했다. 기존 Tailwind 설정, Browserslist, FontAwesome 웹폰트 경로, 청크 크기 경고만 출력됐다.
## 2026-08-11 EventItem 이벤트 시간 Slider 표시

- EventItem의 Slider는 목록 표시용이므로 `disabled` 상태로 두고 이벤트 데이터를 직접 변경하지 않는다.
- Slider의 최소·최대 범위는 MapView의 시나리오 `startTime`과 `endTime`을 전달받아 사용한다.
- 작업 전 EventItem의 원시 날짜 문자열 표시 변경과 EventModal의 3열·침수사고 문구 변경이 작업 트리에 있었으며 이를 보존한다.
- `git diff --check`와 `npm run build`가 통과했다. 기존 Tailwind 설정, Browserslist, FontAwesome 웹폰트 경로, 청크 크기 경고만 출력됐다.
## 2026-08-11 EventModal 이벤트 타입 버튼 선택

- 기존 이벤트 타입 값과 저장 형식은 유지하고, `select` UI만 전체 항목이 보이는 버튼 그룹으로 교체한다.
- 버튼은 폼 제출을 유발하지 않도록 `type="button"`을 사용한다.
- `git diff --check`와 `npm run build`가 통과했다. 기존 Tailwind 설정, Browserslist, FontAwesome 웹폰트 경로, 청크 크기 경고만 출력됐다.
## 2026-08-11 EventModal 시간 범위 Slider

- EventModal은 `startDateTime`과 `endDateTime`을 직접 수정하는 기존 이벤트 모델을 유지한다.
- Slider의 범위는 MapView가 이미 보유한 시나리오 `startTime`과 `endTime`을 전달받아 정한다. 범위가 유효하지 않으면 기존 datetime 입력을 유지한다.
- `git diff --check`와 `npm run build`가 통과했다. 기존 Tailwind 설정, Browserslist, FontAwesome 웹폰트 경로, 청크 크기 경고만 출력됐다.
- 2026-08-04 활성 수정 모드의 엣지 이벤트 차단은 `activeExclusiveMode`가 useEdge가 제공하는 상태에 의존하므로, useEdge에 현재 값을 직접 넘기지 않고 실행 시 평가되는 콜백을 주입한다.
- `git diff --check`와 `npm run build`가 통과했다. 기존 Tailwind 설정 직렬화, Browserslist, FontAwesome 웹폰트 경로, 청크 크기 경고만 출력됐다.

- 2026-08-04 타임라인 이벤트 삭제는 서버 삭제와 목록 갱신이 성공한 뒤 `delete` 이벤트로 MapView에 알린다. 현재 선택된 이벤트가 삭제된 경우에는 context store의 event ID도 먼저 비워, 엣지 초기화가 삭제된 이벤트 데이터를 다시 요청하지 않도록 한다.
- `git diff --check`와 `npm run build`가 통과했다. 기존 Tailwind 설정 직렬화, Browserslist, FontAwesome 웹폰트 경로, 청크 크기 경고만 출력됐다.

- 2026-08-04 시나리오 ZIP 다운로드는 기존 `downloadFile` 유틸리티를 재사용한다. 내보내기 API 응답을 `$fetch`의 `responseType: "blob"`으로 받아 ZIP MIME 타입과 시나리오 ID 기반 파일명으로 저장한다.
- `git diff --check`와 `npm run build`가 통과했다. 기존 Tailwind 설정 직렬화, Browserslist, FontAwesome 웹폰트 경로, 청크 크기 경고만 출력됐다.
- JSZip 타입 선언은 Node `Buffer`의 `ArrayBufferLike`를 허용하지 않으므로, 출력 파일을 `Uint8Array.from()`으로 복사해 전달한다. 이 변경 후 `npm run build`가 통과했다.

- 레이어 표시 제어 버튼은 기존 `title`을 유지하고, 같은 동작을 설명하는 상단 PrimeVue 툴팁을 제공한다.

- `MapView`의 나가기 버튼은 PrimeVue `Popover`로 확인 UI를 표시한다. 취소는 Popover를 닫고, 나가기는 닫은 뒤 기존 `router.back()` 동작을 수행한다.

- 원형 이벤트 영역 라벨은 `polygonFill`의 상대 휘도를 계산해 흰색 또는 진한 텍스트 중 높은 대비를 선택한다. 라벨 halo는 선택한 텍스트 색의 반대색을 사용한다.

- `ScenarioTimeline` 패널은 마운트 상태를 유지한 채 `isScenarioTimelineVisible`에 따라 GPU transform과 opacity를 함께 전환한다. 숨김 상태에는 포인터 이벤트를 막아 보이지 않는 패널의 클릭을 방지한다.

- 이벤트 XML 생성 함수는 `server/api/export/index.post.ts`에 있다. 내보내기 요청 시 이벤트 XML을 조립해 해당 시나리오의 `output/events.xml`에 저장한다.

- `mergeTss`, `mergeEdge`, `mergeNode`도 `scenarioId`만 받고 이벤트 디렉터리를 이름순으로 순회한다. JSON 파일이 없는 디렉터리는 건너뛰며, 각각 `nodeId`, `LINK_ID`, `NODE_ID`가 중복되면 뒤의 이벤트 항목을 사용한다. 결과는 `{scenarioPath}/{scenarioId}/output`의 `tss.xml`, `edge.xml`, `node.xml`에 저장한다.

- `mergeConnections`는 `scenarioId`만 받고 해당 시나리오의 이벤트 디렉터리를 이름순으로 순회한다. `connections.json`이 없는 디렉터리는 건너뛰며, 같은 `nodeId`는 뒤의 이벤트 항목이 앞선 항목을 대체한다. 결과는 `{scenarioPath}/{scenarioId}/output/connections.xml`에 저장한다.

- 엣지 `lineWidth`는 Maptalks zoom stop을 사용한다. 일반 엣지는 줌 레벨 5, 10, 15, 18에서 1, 2, 2, 8px이며, 일방통행·차단·가변차로·수정 엣지는 기존 대비를 유지해 두 배 두께를 사용한다.
- 엣지 hover는 현재 줌에서 stop 값을 보간한 두께의 1.5배를 적용하고, 선 색상은 유지한다. 겹친 엣지가 가려지지 않도록 hover 엣지를 최상단으로 올린다.

- 엣지 API의 공간 인덱스는 `config.mapPath` 아래의 모든 `.geojson`을 재귀적으로 읽어 구성한다. `NODE_ID`가 있는 feature는 첫 번째 항목만 유지하며, `NODE_ID`가 없는 link feature는 모두 유지한다.
- `git diff --check`와 `npm run build`를 통과했다. 기존 Tailwind 설정, Browserslist, FontAwesome 웹폰트, 청크 크기 경고만 출력됐다.

- 도로통제 토글은 클릭한 엣지를 `inboundEdges`, `F_NODE/T_NODE`가 반대인 엣지를 `outboundEdges`로 같은 요청에서 추가 또는 제거한다. 반대 엣지가 없으면 inbound만 변경한다.
- 접근제한 PUT API는 기존 파일이 없을 때도 기본 목록을 생성하고, 기존 `insideEdges`는 보존한다.
- `git diff --check`와 `npm run build`를 통과했다. 기존 Tailwind 설정, Browserslist, FontAwesome 웹폰트, 청크 크기 경고만 출력됐다.

- 일방통행 모드의 내부 선택 상태는 클릭 토글과 스타일 적용에 적합한 `Set<string>`으로 유지하고, API 저장 직전에 `{ linkId, lanes }[]`로 변환한다.
- 기존 oneway.json의 문자열 배열은 읽기 호환만 제공하며, 새 저장과 기본 API 응답은 객체 배열을 사용한다.
- 새 payload의 `lanes`는 일방통행 모드 완료 시 edge layer의 `LANES` 속성에서 읽고, 값이 없거나 유효하지 않으면 `1`로 저장한다. `npm run build`와 `git diff --check`를 통과했다.

- `mergeEdge`는 `properties.LINK_ID` 기준으로 기존 edge를 교체한다. MultiLineString과 LineString 좌표를 SALT shape로 변환하고, 새 엣지에 속도가 없으면 `30`을 기본값으로 사용한다.
- geometry가 없는 엣지는 shape를 만들 수 없으므로 ID를 포함한 오류를 발생시켜 잘못된 XML 생성을 막는다.
- `npx tsc --noEmit --target ES2022 --module NodeNext --moduleResolution NodeNext --types node cmd/merge_edge.ts`, `git diff --check`, Node 24의 모듈 로드 검사를 통과했다.

- `mergeNode`의 `nodes.json` 값은 GeoJSON Feature이며 `properties.NODE_ID`가 병합 키다. `IS_TL`이면 기존 node 생성기와 같이 `traffic_light`와 동일 ID의 `tl` 속성을 출력한다.
- 테스트용 즉시 실행 IIFE는 모듈 import만으로 특정 시나리오 출력 파일을 쓰지 않도록 제거했다.
- `npx tsc --noEmit --target ES2022 --module NodeNext --moduleResolution NodeNext --types node cmd/merge_node.ts`, `git diff --check`, Node 24의 모듈 로드 검사를 통과했다.

- `mergeTss`는 원본 `tss.xml`에서 `tss.json`의 `nodeId`와 같은 `trafficSignal` 블록을 제거한 뒤 새 신호 블록을 추가한다. 각 신호는 첫 phase의 `offset`을 schedule의 offset으로 쓰며 phase의 state·duration을 기록한다.
- 테스트용 즉시 실행 IIFE는 모듈 import만으로 특정 시나리오 출력 파일을 쓰지 않도록 제거했다.
- `npx tsc --noEmit --target ES2022 --module NodeNext --moduleResolution NodeNext --types node cmd/merge_tss.ts`, `git diff --check`, Node 24의 모듈 로드 검사를 통과했다.

- `mergeConnections`는 원본 `volume/data/connection.xml`에서 `connections.json`의 각 `nodeId`와 동일한 `tl` 속성을 가진 연결만 제거하고, 해당 JSON 연결을 마지막에 추가한다. 신호기 없는 연결은 유지한다.
- XML 파서 의존성이 없으므로 SALT의 한 줄 self-closing `connection` 형식만 대상으로 정규식으로 제거하고, 새 연결의 속성값은 XML 이스케이프해 기록한다.
- `npx tsc --noEmit --target ES2022 --module NodeNext --moduleResolution NodeNext --types node cmd/old/merge_connections.ts`와 `git diff --check`를 통과했고, Node 24의 `--experimental-strip-types`로 모듈 로드도 확인했다.

- ArcConnectorLine은 시작·끝 좌표만 보관하고 `arcDegree`는 캔버스 렌더링 시 적용하므로, 선 심볼의 텍스트 배치는 실제 호 중간을 보장하지 않는다.
- 경로와 라벨을 분리해 Label의 좌표를 화면 좌표 기준 호 중앙점으로 계산한다. 라벨에도 동일한 `agentId`를 넣어 기존 수정·삭제 흐름에서 함께 제거한다.
- 호 라벨은 `moveend`, `zoomend`, `rotateend`, `pitchend`에서 재계산한다. `git diff --check`와 `npm run build`가 통과했으며, 기존 Tailwind·FontAwesome·chunk size 경고만 남았다.

- EdgeEditor의 `onewayLinkIds`는 `GET /api/oneway/[id]` 응답의 `selectedLinks`에서 가져온다.
- `onewayBlockedLinkIds`는 같은 oneway 응답의 `pairs`를 사용하며 배열형과 기존 객체형을 모두 `Set<string>`으로 정규화한다.
- `blockedLinkIds`는 `GET /api/accesscontrols/scenario_01` 응답의 `data.inboundEdges`에서 가져온다.
- 두 조회 모두 context store의 `scenarioId`, `eventId`를 query로 전달하고 EdgeEditor mount 시 병렬 실행한다.
- API 조회 실패 시 세 목록은 빈 값으로 유지해 링크 속성 편집 자체는 계속 가능하게 한다.
- EdgeEditor 자체 조회 변경 후 `git diff --check`와 `npm run build`가 통과했다. 빌드에는 기존 FontAwesome 경로, chunk size 및 Nitro 순환 chunk 경고가 남았다.
- 작업 전부터 있던 EdgeEditor의 `currentLinkType` 표시 변경과 MapView의 `console.log(oneway)`는 이번 변경에 포함하지 않고 보존한다.

- MapView 숫자 키 줌 단축키는 `1→11`, `2→12`, `3→13`, `4→14`, `5→15`, `6→16`, `7→17`로 매핑한다.
- 입력창, textarea, select, contenteditable 내부와 Ctrl·Alt·Meta 조합에서는 브라우저 및 입력 동작을 방해하지 않도록 줌 단축키를 무시한다.
- keydown listener는 MapView mount 시 등록하고 unmount 시 제거한다.
- 숫자 키 줌 단축키 변경 후 `git diff --check`와 `npm run build`가 통과했다. 빌드에는 기존 FontAwesome 경로 및 chunk size 경고만 남았다.

- 엣지·노드·이벤트 팝업은 루트에서 내부 `click` 전파를 막고, 마운트 동안 등록한 `document.click`에서 `close` 이벤트를 발생시킨다.
- 문서 클릭 listener는 각 팝업의 unmount 시 제거해 팝업 재오픈 때 중복 실행되지 않도록 한다.
- 팝업 내부 버튼은 루트의 전파 차단 범위에 있으므로 기존 편집·삭제·이벤트 작업 동작을 유지한다.
- 팝업 바깥 클릭 닫기 변경 후 `git diff --check`와 `npm run build`가 통과했다. 빌드에는 기존 FontAwesome 경로 및 chunk size 경고만 남았다.

- 노드 상세정보 팝업은 기존 `MapNodeDetailPopup.vue`를 유지하고, 선택 트리거만 일반 클릭에서 `contextmenu`로 이동한다.
- 노드 우클릭은 브라우저 기본 메뉴와 지도 이벤트 전파를 막고 클릭 화면 좌표를 기존 선택 상태에 저장한다.
- 링크 추가, 연결성 검증 외부 콜백, Alt 신호 편집은 기존 왼쪽 클릭 핸들러에 유지한다.
- 노드 우클릭 상세 팝업 변경 후 `git diff --check`와 `npm run build`가 통과했다. 빌드에는 기존 FontAwesome 경로 및 chunk size 경고만 남았다.

- 링크 상세정보 팝업은 기존 `MapEdgeDetailPopup.vue`를 그대로 사용하고, 선택 트리거만 일반 클릭에서 `contextmenu`로 이동한다.
- 링크 일반 클릭의 외부 콜백, 사용자 추가 링크 Ctrl 삭제, Alt 속성 편집, 도로통제 모드 동작은 유지한다.
- 링크 우클릭은 브라우저 기본 메뉴와 지도 이벤트 전파를 막고 `clientX/clientY`를 기존 `selectEdge`에 전달한다.
- 링크 우클릭 상세 팝업 변경 후 `git diff --check`와 `npm run build`가 통과했다. 빌드에는 기존 FontAwesome 경로 및 chunk size 경고만 남았다.

- 도로통제 모드는 `useEdge`가 상태를 소유하고, 활성 상태에서 일반 링크 클릭 시 기존 `toggleBlockedEdge`를 호출한다.
- 기존 Ctrl+클릭 차단 분기는 제거하되, 사용자 추가 링크의 Ctrl+클릭 삭제와 Alt+클릭 속성 편집 우선순위는 유지한다.
- 도로통제 모드는 `activeExclusiveMode`에 포함해 기존 편집 모드들과 상호 배타적으로 동작한다.
- 도로통제 모드 변경 후 `git diff --check`와 `npm run build`가 통과했다. 빌드에는 기존 FontAwesome 경로 및 chunk size 경고만 남았다.

- 이벤트 영역의 기존 `maptalks.setMenu()` 항목 다섯 개는 유지하되, 표시 UI만 `useEdge`와 같은 선택 geometry/화면 좌표 상태 및 Vue 팝업 구조로 교체한다.
- 이벤트 일반 클릭의 기존 편집 모달 동작은 유지하고, 기존 컨텍스트 메뉴를 대체하는 팝업은 `contextmenu` 이벤트에서 연다.
- 이벤트 작업 팝업 변경 후 `git diff --check`와 `npm run build`가 통과했다. 빌드에는 기존 FontAwesome 경로 및 chunk size 경고만 남았다.

- `editNodeSignalAndConnections`는 모듈 스코프 함수라서, `useToast()`를 함수 내부에서 직접 호출하지 않고 `useNode()`에서 주입하는 방식으로 처리했다.
- 기존 로그는 경고 토스트로 대체했다.
- 메시지는 요청대로 `Event 선택하세요`로 넣었다.
- `npm run build`는 이번 변경과 무관한 `store/project` 파일 해석 오류로 실패했다.
- `nodeTooltip`은 기본 `mousemove` 추적을 끄고, `mouseover` 시 `node.getCoordinates()`로 다시 보여주도록 바꿨다.
- 현재 요청에서는 노드 좌표 대신 지도 뷰포트의 상단 중앙 좌표를 `containerPointToCoordinate(new Point(width / 2, 24))`로 계산해 표시한다.
- `useEdge.ts`의 두 툴팁도 같은 상단 중앙 좌표를 쓰도록 맞추고, 카드 폭과 padding을 넓혔다.
- `editEdgeLinkProperties`의 이벤트 미선택 분기에는 `useNode.ts`와 같은 `toast.add` 경고를 넣었다.
- `nodeMenu`와 `edgeMenu`는 `eventId` watcher로 제어하고, 값이 없으면 `removeMenu()`로 아예 숨긴다.
- `eventId`가 다시 생기면 watcher가 각 geometry에 `setMenu()`를 재적용한다.
- `ScenarioTimeline.vue`의 road 트랙은 항목을 `w-max`로 두고 세로 패딩과 트랙 간격을 줄여 더 촘촘하게 보이도록 했다.
- `traffic_demand_management` 트랙도 같은 방식으로 `w-max`, 더 작은 세로 패딩, 한 줄 레이아웃을 적용했다.
- `SignalEditor.vue`의 초기화는 `confirm()`을 제거하고 footer에서 인라인 `Yes / No` 확인 후 `emit('delete')`가 발생하도록 바꿨다.
- `ScenarioTimeline.vue`의 New Event 버튼은 모달을 열 때 `scenarioStartTime` / `scenarioEndTime`을 `datetime-local` 형식으로 주입한다.
- 일방통행 모드 진입 시에는 `initEdges()` 전체를 다시 호출하지 않고, 동일한 `/api/oneway/[eventId]` 조회 방식만 사용해 현재 이벤트의 저장 목록을 복원한다.
- 조회 결과가 빈 목록이어도 이전 선택이 남지 않도록 기존 일방통행 스타일과 상태를 먼저 초기화한 뒤 서버 결과를 적용한다.
- 이번 변경의 `git diff --check`는 통과했으며, `npm run build`는 기존 `pages/scenario_events/[id].vue`의 `store/project` 누락 오류로 중단됐다.
- `onewayPairLinks`는 선택 링크별 메타데이터 객체 대신 반대 방향 링크 ID만 보관하는 `Set<string>`으로 변경한다.
- `Set`은 JSON으로 직접 직렬화할 수 없으므로 API 저장 payload에서는 문자열 배열로 변환한다.
- 기존 `oneway.json`의 객체형 `pairs`도 계속 읽을 수 있도록 배열과 객체를 모두 `Set<string>`으로 변환한다.
- 일방통행 페어 Set 변경의 `git diff --check`는 통과했으며, `npm run build`는 기존 `store/project` 누락 오류로 중단됐다.
- `road_management track`은 요청에 적힌 `EdgeEditor.vue`가 아니라 `ScenarioTimeline.vue`에 있으므로 실제 주석과 반복 목록이 있는 컴포넌트에 적용한다.
- 이벤트 구간은 `scenarioStartTime`부터 `scenarioEndTime`까지를 0~100%로 환산하고, 시나리오 범위를 벗어난 이벤트 값은 시간축 내부로 제한한다.
- 도로관리 이벤트 행은 시간축 너비를 확보하기 위해 `w-max`에서 `w-full`로 변경했다.
- 시간축 변경 후 `git diff --check`는 통과했고 컴포넌트도 Vite 변환을 통과했다. 전체 빌드는 기존 `pages/scenario_events/[id].vue`의 `store/project` 누락 오류로 중단됐다.
- `traffic_demand_management` 트랙도 `road_management`와 같은 `w-full` 카드, 좌측 막대 마커, 시나리오 전체 시간축을 적용했다.
- `git diff --check`는 통과했다. `npm run build`는 기존과 동일하게 `pages/scenario_events/[id].vue`가 import하는 `store/project` 누락 오류로 중단됐다.
- `accesscontrols/[id].post.ts`는 파일에서 읽은 표준 GeoJSON `MultiLineString`을 넘기는데, `ensureGeoJSONLineString`은 해당 좌표를 `{x,y}` 객체로 가정해 `[undefined, undefined]`가 될 수 있었다.
- 좌표 정규화는 표준 GeoJSON 배열 좌표와 maptalks `{x,y}` 좌표를 모두 받아들이도록 `utils/maputils.ts` 안에서만 최소 수정한다.
- 임시 검증 스크립트로 `links.original.geojson` 첫 좌표 기준 2km 원 교차 검색을 호출했을 때 `19`개 링크가 반환되어 빈 배열 문제가 재현되지 않음을 확인했다.
- 이번 변경의 `git diff --check`는 통과했다. `npm run build`는 기존과 동일하게 `pages/scenario_events/[id].vue`가 import하는 `store/project` 누락 오류로 중단됐다.
- `accesscontrols/[id].post.ts`의 진입 링크는 링크 첫 좌표가 area 밖이고 마지막 좌표가 area 안인 경우로 정의한다.
- 진출 링크는 링크 첫 좌표가 area 안이고 마지막 좌표가 area 밖인 경우로 정의한다.
- 저장 값은 기존 GET 응답 키와 맞춰 `inboundVehicles`, `outboundVehicles`에 `LINK_ID` 문자열 배열로 기록한다.
- 임시 검증 스크립트에서 `links.original.geojson` 첫 좌표 기준 2km 원으로 계산했을 때 진입 링크 3개, 진출 링크 3개가 반환됐다.
- 진입·진출 링크 계산 변경의 `git diff --check`는 통과했다. `npm run build`는 기존과 동일하게 `pages/scenario_events/[id].vue`의 `store/project` 누락 오류로 중단됐다.
- `useEdge.ts` 심볼 단일화는 직접 색상을 덮어쓰는 경로를 줄이는 범위로 제한한다.
- 심볼 우선순위는 수정됨, 차단됨, 일방통행, 사용자 추가, 기본 순서로 둔다.
- hover out은 클릭 이후 바뀐 `IS_BLOCKED` 같은 상태를 되돌리지 않도록 저장된 과거 심볼 대신 현재 properties 기준으로 다시 계산한다.
- 엣지 심볼 단일화 변경의 `git diff --check`는 통과했다. `npm run build`는 252개 모듈 변환 후 기존과 동일하게 `pages/scenario_events/[id].vue`의 `store/project` 누락 오류로 중단됐다.
- `_syncEdgesToViewport()`는 viewport 안팎의 edge/node geometry 추가·삭제만 담당하도록 분리한다.
- blocked/oneway 적용은 viewport sync 성공 이후 호출부에서 명시적으로 `refreshEdgeStates()`를 실행하는 방식으로 둔다.
- viewport sync side effect 분리 변경의 `git diff --check`는 통과했다. `npm run build`는 249개 모듈 변환 후 기존과 동일하게 `pages/scenario_events/[id].vue`의 `store/project` 누락 오류로 중단됐다.
- 1순위 composable 분리는 `useEdgeLayer.ts`를 새로 만들고, edge/node/laneDebug 레이어 생성과 viewport sync, visibility watcher, 레이어 cleanup을 이동한다.
- `useEdge.ts`의 공개 API는 `initEdgeLayer`, `visible`, `cleanupEdge` 이름을 유지해 `MapView.vue` 변경 없이 연결한다.
- `edgeLayer`와 `laneDebugLayer`는 기존 useEdge 내부 상태 대신 `useEdgeLayer.ts`에서 export하는 공유 ref로 둔다.
- `useEdgeLayer.ts` 첫 줄에는 새 source file 규칙에 맞춰 한국어 역할 주석을 추가했다.
- useEdgeLayer 분리 변경의 `git diff --check`는 통과했다. `npm run build`는 251개 모듈 변환 후 기존과 동일하게 `pages/scenario_events/[id].vue`의 `store/project` 누락 오류로 중단됐다.
- 2순위 composable 분리는 `useEdgeVisualState.ts`를 새로 만들고, 심볼 계산/적용과 edge 상태 표시 함수만 이동한다.
- access control API 조회와 oneway API 조회는 다음 분리 후보 영역이므로 이번에는 `useEdge.ts`에 남긴다.
- `useEdgeVisualState.ts` 첫 줄에는 새 source file 규칙에 맞춰 한국어 역할 주석을 추가했다.
- useEdgeVisualState 분리 변경의 `git diff --check`는 통과했다. `npm run build`는 252개 모듈 변환 후 기존과 동일하게 `pages/scenario_events/[id].vue`의 `store/project` 누락 오류로 중단됐다.
- 3순위 composable 분리는 `useEdgeSelection.ts`를 새로 만들고, 링크 선택 상태와 클릭 위치 팝업 상태, 속성 편집, 삭제 로직만 이동한다.
- 신호/차선 디버그 렌더링은 다음 분리 후보 영역이므로 이번에는 `showEdgeLaneDebug` 콜백으로만 연결한다.
- `useEdgeSelection.ts` 첫 줄에는 새 source file 규칙에 맞춰 한국어 역할 주석을 추가했다.
- useEdgeSelection 분리 변경의 `git diff --check`는 통과했다. `npm run build`는 257개 모듈 변환 후 기존과 동일하게 `pages/scenario_events/[id].vue`의 `store/project` 누락 오류로 중단됐다.
- 4순위 composable 분리는 `useEdgeAccessControl.ts`를 새로 만들고, access control API 조회·저장, blocked edge refresh, Ctrl 클릭 차단 토글만 이동한다.
- blocked edge의 실제 시각 적용은 `useEdgeVisualState`의 `updateBlockedEdges`와 `applyEdgeVisualState`를 주입받아 처리한다.
- `useEdgeAccessControl.ts` 첫 줄에는 새 source file 규칙에 맞춰 한국어 역할 주석을 추가했다.
- useEdgeAccessControl 분리 변경의 `git diff --check`는 통과했다. `npm run build`는 252개 모듈 변환 후 기존과 동일하게 `pages/scenario_events/[id].vue`의 `store/project` 누락 오류로 중단됐다.
- 링크의 일반 클릭만 상단 작업 UI 선택으로 처리하고, 기존 Ctrl/Alt 클릭과 일방통행 선택 콜백은 우선하여 현재 동작을 유지한다.
- 선택 링크 정보는 `useEdge.ts`의 모듈 상태로 보관하고 `MapView.vue`에서 읽어 상단 메뉴 바로 아래에 표시한다.
- 링크 속성·삭제는 컨텍스트 메뉴가 호출하던 기존 `editEdgeLinkProperties`, `deleteLink` 로직을 재사용한다.
- 링크 상단 작업 UI 변경은 Vue 컴파일과 252개 모듈 변환을 통과했다. 전체 빌드는 기존 `pages/scenario_events/[id].vue`의 `store/project` 누락 오류로 중단됐다.
- 링크 상세 팝업 위치는 maptalks geometry 클릭 이벤트의 `domEvent.clientX/clientY`를 화면 좌표로 저장해 `fixed` 요소에 적용한다.
- 선택 링크와 팝업 위치는 같은 클릭에서 함께 교체하며, 닫기 동작은 두 상태를 모두 초기화한다.
- 클릭 위치 상세 팝업 변경은 Vue 컴파일과 252개 모듈 변환을 통과했다. 전체 빌드는 기존 `pages/scenario_events/[id].vue`의 `store/project` 누락 오류로 중단됐다.
- 노드의 일반 클릭만 상세 팝업을 열며, Alt 클릭·링크 추가 모드·외부 노드 클릭 콜백은 기존 동작을 우선한다.
- 노드 컨텍스트 메뉴의 `신호&커넥션 편집`, `교차로 삭제` 기능은 클릭 위치 상세 팝업 버튼으로 이전한다.
- 링크와 노드 선택 상태는 MapView watcher에서 상호 배타적으로 닫아 지도 상세 팝업이 하나만 보이도록 한다.
- 노드 상세 팝업 변경은 Vue 컴파일과 261개 모듈 변환을 통과했다. 전체 빌드는 기존 `pages/scenario_events/[id].vue`의 `store/project` 누락 오류로 중단됐다.
- `useEdge()` 내부 watcher 중복 등록을 막기 위해 MapView를 edge composable의 단일 소유자로 둔다.
- `usePersistence`에는 실제 사용하는 `updateEdgeProperty`, `removeUpdatedFlag`만 의존성 객체로 전달한다.
- `SignalEditor`에는 `deleteAllConnections`, `generateAutoSignals`, `autoGenerateConnections`을 함수 props로 전달한다.
- `useEdge()` 실제 호출은 `MapView.vue` 한 곳만 남았으며 eventId watcher도 화면당 하나만 등록된다.
- 단일 호출 변경은 Vue 컴파일과 266개 모듈 변환을 통과했다. 전체 빌드는 기존 `pages/scenario_events/[id].vue`의 `store/project` 누락 오류로 중단됐다.
- 이번 분리는 `useEdge.ts` 안의 신호 커넥션 편집과 차선 디버그 렌더링 범위만 `useSignalConnections.ts`로 자른다.
- `useSignalConnections.ts`는 `selectedSignalNode`, `currentConnections`를 그대로 노출하고, `useEdge.ts`의 외부 API 이름은 유지한다.
- laneDebugLayer를 사용하는 watcher와 connector symbol 갱신 로직도 함께 이동해 `useEdge.ts`의 책임을 줄였다.
- useSignalConnections 분리 후 `git diff --check`는 통과했다. `npm run build`는 253개 모듈 변환 후 기존과 동일하게 `pages/scenario_events/[id].vue`의 `store/project` 누락 오류로 중단됐다.
- 이번 2차 분리는 `useSignalConnections.ts`를 그대로 다시 쪼개되, 커넥터 편집 상태와 이벤트 로직만 `useSignalConnectionEditor.ts`로 이동하는 범위로 제한한다.
- `showLaneDebug`의 lane line 렌더링과 교차로/edge lane debug 표시는 `useSignalConnections.ts`에 남기고, connector geometry 생성과 phase 상태 변경은 새 composable로 위임한다.
- `useSignalConnectionEditor.ts`는 connector hover, Ctrl 삭제, phase 토글, auto connection/signal 생성, linkIndex 재정렬을 담당한다.
- 2차 분리 변경의 `git diff --check`는 통과했다. `npm run build`는 268개 모듈 변환 후 기존과 동일하게 `pages/scenario_events/[id].vue`의 `store/project` 누락 오류로 중단됐다.
- 이번 타입 경고 수정은 로직 변경 없이 `signalStore` 옵션 타입을 setup store 실제 반환 타입으로 맞추는 범위로 제한한다.
- `useSignalConnections.ts`와 `useSignalConnectionEditor.ts`의 `signalStore` 옵션을 `ReturnType<typeof useSignalStore>`로 명시해 `storeToRefs(signalStore)`의 state key 추론이 복원되도록 했다.
- 이번 타입 수정의 `git diff --check`는 통과했다. `npm run build`는 251개 모듈 변환 후 기존과 동일하게 `pages/scenario_events/[id].vue`의 `store/project` 누락 오류로 중단됐다.
- 이번 cleanup 수정은 `cleanupSignalConnections()`가 laneDebugLayer, connector highlight, 선택 노드, connection/phase 상태까지 함께 정리하도록 보강하는 범위로 제한한다.
- `cleanupSignalConnections()`는 이제 `clearSignalSelection()`, connector editor cleanup, `signalStore.setSelectedSignalNode(null)`를 순서대로 호출해 지도 레이어와 signal store 상태를 함께 초기화한다.
- `useSignalConnectionEditor.ts`에는 `cleanupConnectionEditor()`를 추가해 `highlightedConnectorIndex`, `currentConnections`, `savedPhases`, `selectedPhaseIndex`를 기본값으로 되돌리도록 했다.
- 이번 cleanup 수정의 `git diff --check`는 통과했다. `npm run build`는 252개 모듈 변환 후 기존과 동일하게 `pages/scenario_events/[id].vue`의 `store/project` 누락 오류로 중단됐다.
- MapView 개선 1번은 지역 변경 등으로 `init()`이 다시 실행될 때 `watch(incomingEdges, ...)`와 `map.on("click", handleMapClick)`가 누적되는 문제를 막는 범위로 한정한다.
- 2026-07-13 대피소 목록 패널 통합 작업은 `MapView.vue` 안에서만 처리한다.
- 기존에 주석 처리된 `menu_shelter` 탭 블록이 남아 있으므로, 별도 대피소 슬라이딩 패널을 유지하기보다 공통 우측 패널에 shelter 탭을 복구하는 쪽이 변경 범위가 가장 작다.
- 상단 `대피소` 버튼은 목록 패널 진입 버튼으로 해석하고, 대피소 추가 모드는 공통 패널 안의 탭 헤더 버튼으로 유지한다.
- `npm run build`는 통과했고, 이번 작업과 무관한 기존 Tailwind 직렬화 경고, FontAwesome 웹폰트 경고, Nitro 순환 의존성 경고만 그대로 출력됐다.

- 2026-07-14 이벤트 영역 이동 제한 작업은 `useEvent.ts`의 geometry `draggable` 설정과 추가 모드 전환만 변경한다.
- 링크 기반 이벤트 영역은 기존처럼 이동 대상에서 제외하고, 일반 이벤트 영역은 `isAddMode`가 활성화된 경우에만 드래그 이동을 허용한다.
- 기존 영역과 추가 중 생성된 영역 모두에 반영되도록 모드 전환 시 레이어의 geometry `draggable` 설정을 일괄 갱신한다.
- `git diff --check`와 `npm run build`가 통과했다. 기존 Tailwind 설정, Browserslist, FontAwesome 웹폰트, 청크 크기 경고만 출력됐다.

- 2026-07-15 로거 헤더는 `module | caller` 조합을 48자로 제한하고, 짧은 값은 `padEnd`로 공백을 채워 메시지 열을 고정한다.
- 폭을 초과하는 경로는 마지막 세 자리를 줄임표로 대체해 헤더와 로그 내용의 시작 위치가 밀리지 않게 한다.
- `git diff --check`와 `npm run build`가 통과했다. 기존 Tailwind 설정, Browserslist, FontAwesome 웹폰트, 청크 크기 경고만 출력됐다.

- 2026-07-14 멀티탭과 ScenarioTimeline 토글 버튼은 동일한 `size-8` 정사각형 다크 버튼 스타일로 통일한다.
- 좌우 패널의 슬라이드 위치와 화살표 방향은 기존 동작을 유지하고, 버튼의 표시 스타일만 맞춘다.
- `git diff --check`와 `npm run build`가 통과했다. 기존 Tailwind 설정, Browserslist, FontAwesome 웹폰트, 청크 크기 경고만 출력됐다.

- 2026-07-14 차단링크 감추기는 서버 차단 목록을 삭제하지 않고, 현재 지도 geometry의 `IS_BLOCKED` 표시만 해제한 뒤 `useEdgeVisualState`의 기존 심볼 계산을 다시 적용한다.
- 이를 위해 `useEvent`가 별도 `useEdge()`를 생성하지 않고, `MapView`에서 단일 `useEdge()` 인스턴스의 `hideBlockedEdges` 함수를 주입받는다.
- `git diff --check`와 `npm run build`가 통과했다. 기존 Tailwind 설정, Browserslist, FontAwesome 웹폰트, 청크 크기 경고만 출력됐다.

- 2026-07-14 다각형 내부 링크 판정에서는 Turf가 지원하지 않는 `MultiLineString`을 직접 넘기지 않고, 구성 선분을 각각 `LineString`으로 변환해 모두 영역 안인지 확인한다.
- `git diff --check`와 `npm run build`가 통과했다. 기존 Tailwind 설정, Browserslist, FontAwesome 웹폰트, 청크 크기 경고만 출력됐다.

- 2026-07-14 실제 `area.coordinates`는 `[[lng, lat], ...]`인 평면 링이므로, `normalizePolygonCoordinates`는 첫 번째 좌표값이 다시 배열인 경우에만 중첩 링으로 판단해야 한다.
- `git diff --check`와 `npm run build`가 통과했다. 기존 Tailwind 설정, Browserslist, FontAwesome 웹폰트, 청크 크기 경고만 출력됐다.

- 2026-07-14 다각형 이벤트 영역 접근제한 작업은 `useEvent.ts`와 `accesscontrols/[id].post.ts`에 한정한다.
- 다각형도 원형과 동일하게 링크 시작·끝점의 영역 포함 여부로 진입·진출을 분류하고, 선분 전체가 영역 내부인 링크를 내부 링크로 저장한다.
- 클라이언트는 maptalks 다각형 좌표를 숫자 배열로 바꿔 `POST /api/accesscontrols/scenario_01`에 전달하고, 서버는 닫힌 Turf polygon으로 정규화해 기존 원형 응답 형식에 맞춰 저장한다.
- `git diff --check`와 `npm run build`가 통과했다. 기존 Tailwind 설정, Browserslist, FontAwesome 웹폰트, 청크 크기 경고만 출력됐다.
- 2026-07-13 Create Event Dialog Slider 추가 작업은 `ScenarioTimeline.vue` 한 파일 안에서 해결한다.
- 구현 방식은 Edit Event Dialog에 이미 있는 Slider 블록을 기준으로 Create Event Dialog에 동일한 UI를 붙이고, 가능한 한 기존 생성 이벤트 상태 바인딩을 재사용하는 쪽으로 제한한다.
- Create Dialog에는 `createSliderRange`, `createSliderMin`, `createSliderMax`와 `watch([formStartTime, formEndTime], ...)`, `onCreateSliderChange()`를 추가해 Edit Dialog와 같은 방식으로 시간 입력과 Slider를 양방향 동기화했다.
- `npm run build`는 통과했고, 이번 작업과 무관한 기존 Tailwind 직렬화 경고, FontAwesome 웹폰트 경고, Nitro 순환 의존성 경고만 그대로 출력됐다.
- 기존 map/composable 구조는 유지하고, MapView 안에서 stop handle과 map click 등록 상태만 관리해 중복 실행 가능성을 줄인다.
- `git diff --check`는 통과했고, `npm run build`는 기존 `pages/scenario_events/[id].vue`의 `store/project` 누락 오류로 중단됐다.
- MapView 재진입 시 노드가 표시되지 않는 문제는 `useEdgeLayer.cleanupEdgeLayer()`가 `nodeLayer` 전역 ref를 초기화하지 않아 제거된 이전 map의 nodes 레이어를 재사용하려는 흐름이 원인으로 판단했다.
- `cleanupEdgeLayer()`에서 `nodeLayer.value = null`도 함께 처리해 다음 진입의 `initEdgeLayer()`가 새 maptalks map에 nodes 레이어를 다시 생성하도록 했다.
- nodeLayer cleanup 변경 후 `git diff --check`는 통과했고, `npm run build`는 기존 `pages/scenario_events/[id].vue`의 `store/project` 누락 오류로 중단됐다.

- 2026-07-14 ScenarioTimeline 토글 작업은 `MapView.vue`의 기존 좌측 오버레이만 수정한다.
- 숨김 상태에서도 다시 열 수 있도록, 타임라인 컨테이너와 별도의 토글 버튼을 같은 위치에 두고 CSS transform으로 왼쪽 슬라이드 처리한다.
- `isScenarioTimelineVisible` 상태는 기본 표시로 두고, 숨김 시 타임라인 폭과 좌측 여백만큼 `translateX`해 화면 밖으로 이동한다.
- 토글 버튼은 타임라인 외부에 두어 숨김 상태에서도 좌측 상단에서 다시 열 수 있게 한다.
- `git diff --check`와 `npm run build`가 통과했다. 기존 Tailwind 설정, Browserslist, FontAwesome 웹폰트, 청크 크기 경고만 출력됐다.
## 2026-07-20 위험 발생 지역 심볼 강조

- 위험 지역은 이벤트별 `fillColor`와 `strokeColor`를 유지하되, `strokeColor`가 없을 때만 짙은 적색 경계를 사용한다.
- 채움 투명도는 사용자가 설정한 값을 존중하면서도 최소 `0.24`로 보장해 일반 지도 레이어 위에서 영역이 사라지지 않게 한다.
- 굵은 점선 테두리와 흰색 halo를 둔 짙은 라벨로 원전사고·침수피해 등 위험 발생 지역의 경계와 이름을 함께 빠르게 식별하도록 한다.
## 2026-07-20 원형 이벤트 드래그 생성

- 원형 이벤트는 `mousedown`에서 중심 좌표와 임시 Circle을 만들고, `mousemove`에서 `map.computeLength`로 반경을 갱신한다.
- `mouseup`에서만 기존 이벤트 저장 API를 호출하며, 일반 지도 `click` 핸들러는 원형일 때 저장하지 않아 중복 생성을 막는다.
- 폴리곤·타원·링크는 기존 `click` 기반 생성 흐름을 그대로 사용한다.
- MapView가 map event 등록의 단일 소유자로서 드래그 이벤트도 초기화와 cleanup 시 함께 등록·해제한다.
## 2026-07-20 원형 이벤트 드래그 중 지도 패닝 방지

- Maptalks 지도 드래그 핸들러는 `mousedown` 이전의 `map.options.dragPan` 값을 사용하므로, 원형 추가 모드에 들어가는 시점에 패닝을 비활성화한다.
- 기존 `dragPan` 설정은 `previousDragPan`에 저장해 폴리곤·타원·링크로 전환하거나 추가 모드를 종료하면 정확히 복원한다.
- 이 변경은 원형 추가 모드에만 적용되며, 원형 드래그 종료 후 이벤트 저장 로직은 변경하지 않는다.
## 2026-07-20 예외사건 도형 선택

- 예외사건 관리와 차단영역 버튼은 즉시 추가 모드로 진입하지 않고, `circle`과 `polygon`만 포함한 select를 연다.
- select에서 도형을 고르면 `eventAreaType`을 해당 모드 객체로 설정한 뒤 기존 `toggleEventAreaAddMode()`를 호출해 생성 동작을 재사용한다.
- 추가 모드가 시작된 뒤에는 선택 UI 대신 현재 도형 이름만 보여 주어 타원·링크로 전환하는 우회 경로를 없앤다.
## 2026-07-20 다각형 꼭짓점 선택 생성

- 다각형 추가 중 클릭한 좌표는 `polygonDrawPoints`에 누적하고, 마우스 이동은 점선 LineString 미리보기로 표시한다.
- 꼭짓점이 세 개 이상이면 시작점 20m 이내 클릭을 닫기 동작으로 인식해 첫 좌표를 끝에 다시 넣은 닫힌 링을 저장한다.
- 임시 미리보기는 다각형 저장 전과 추가 모드 종료 시 제거하며, 원형 드래그와 링크·타원 생성 흐름은 건드리지 않는다.
## 2026-07-20 이벤트 색상 점선 테두리

- `getCircleSymbol`의 점선 테두리는 `strokeColor` 대신 이벤트 도형에 설정된 `fillColor`를 사용한다.
- 다각형 작성 중 점선 미리보기도 실제 새 이벤트 생성에 쓰는 `NEW_EVENT_FILL_COLOR`를 사용해 저장 후 색상과 일치시킨다.
## 2026-07-20 출발·도착 원형 영역 드래그 생성

- 출발·도착 영역 중 `circle`만 mousedown·mousemove·mouseup으로 반경을 지정한 뒤 저장한다.
- 원형 영역 추가 모드는 map의 기존 `dragPan` 값을 보존해 비활성화하고, 모드를 끄거나 비원형으로 전환하면 복원한다.
- MapView는 이벤트 영역과 동일하게 agent area 드래그 핸들러를 등록·해제하며, polygon·ellipse의 기존 클릭 추가 흐름은 유지한다.
## 2026-07-20 예외사건 즉시 추가 모드와 도형 버튼

- 예외사건 관리와 차단영역 버튼은 `circle`을 기본 `eventAreaType`으로 설정한 뒤 즉시 기존 추가 모드를 시작한다.
- 추가 모드 UI는 select 대신 원·다각형 버튼을 함께 표시하며, 선택 변경은 `eventAreaType`만 갱신해 기존 생성 로직을 그대로 사용한다.

## 2026-07-21 ScenarioTimeline 이벤트 트랙 통합

- `roadEvents`와 `trafficEvents`의 중복 템플릿을 `eventTracks` 메타데이터 배열과 단일 `v-for`로 통합한다.
- 도로관리는 emerald, 교통수요관리는 amber 색상을 헤더·선택 상태·호버·타임라인 바에 유지한다.
- 이벤트 선택, 수정, 삭제 핸들러는 기존 함수를 그대로 사용한다.
- `git diff --check`와 `npm run build`가 통과했다. 기존 Tailwind 설정, FontAwesome 웹폰트, 청크 크기, Nitro 순환 의존성 경고만 출력됐다.

## 2026-07-21 프로젝트 신규 엣지 조회

- `edges.json`은 `LINK_ID`를 키로 하는 GeoJSON Feature 객체를 저장한다. 사용자 추가 엣지는 기본 GeoJSON 공간 인덱스에 없으므로, 기본 검색 결과의 속성만 갱신하는 현재 병합으로는 반환될 수 없다.
- 병합은 기본 검색 결과를 `LINK_ID` 기준으로 갱신한 뒤, 기본 목록에 없는 프로젝트 엣지를 한 번만 추가하는 방식으로 제한한다. 이렇게 하면 수정된 기본 엣지 중복과 신규 엣지 누락을 동시에 방지한다.
- `git diff --check`와 `npm run build`가 통과했다. 빌드에는 기존 Tailwind 설정 직렬화, Browserslist, FontAwesome 웹폰트, 청크 크기 및 Nitro 순환 의존성 경고만 출력됐다.

## 2026-07-22 이벤트 영역 애니메이션

- 사건·사고 위치를 뜻하는 이벤트 영역은 일반 조회 상태에서만 채움과 경계를 맥동시켜 지도에서 빠르게 식별되도록 한다.
- 추가 모드와 geometry 편집 중에는 시각적 방해와 심볼 충돌을 막기 위해 애니메이션을 중지하고 기본 심볼을 복원한다.
- 링크형 이벤트 표시는 금지 아이콘의 크기와 투명도를 맥동시키며, 이벤트 수정·삭제·레이어 초기화·숨김과 composable unmount 시에는 반복 player를 정리한다.
- `git diff --check`와 `npm run build`가 통과했다. 기존 FontAwesome 웹폰트, 청크 크기, Nitro 순환 의존성 경고만 출력됐다. `nuxi typecheck`는 Node 24와 임시 `vue-tsc` 패키지의 호환성 오류로 실행되지 않았다.

## 2026-07-22 이벤트 영역 수정 심볼 동기화

- 이벤트 수정은 새 객체를 생성하므로, geometry별 animation Map도 `updateEvent`에서 새 객체로 갱신해야 모달 종료 후 애니메이션 재시작이 이전 심볼을 덮어쓰지 않는다.
- `git diff --check`와 `npm run build`가 통과했다. 기존 FontAwesome 웹폰트, 청크 크기, Nitro 순환 의존성 경고만 출력됐다.

## 2026-07-22 ScenarioTimeline 초기 슬라이드

- ScenarioTimeline은 지도 데이터 초기화가 끝난 뒤 다음 렌더 프레임에서 표시 상태를 켜, 초기에는 숨김 transform 상태였다가 기존 CSS transition으로 슬라이드 인하도록 한다.
- `git diff --check`와 `npm run build`가 통과했다. 기존 FontAwesome 웹폰트, 청크 크기, Nitro 순환 의존성 경고만 출력됐다.

## 2026-07-22 ScenarioTimeline 패널·토글 동기화

- 열린 토글의 left는 패널 폭 `max(20rem, 25vw)`와 패널·버튼 사이 간격을 반영한 `max(20.75rem, calc(25vw + 0.75rem))`로 계산한다.
- 패널 transform과 토글 위치는 동일한 500ms cubic-bezier 곡선을 사용해 함께 움직인다.
- `git diff --check`와 `npm run build`가 통과했다. 기존 FontAwesome 웹폰트, 청크 크기, Nitro 순환 의존성 경고만 출력됐다.

## 2026-07-22 ScenarioTimeline 반응형 숨김

- 숨김 transform은 고정 21rem 대신 `calc(100% + 0.5rem)`을 사용해 패널의 실제 폭을 따른다.
- 토글은 transform되는 패널 밖의 형제 요소로 두어, 패널이 숨겨져도 화면 왼쪽에서 항상 접근할 수 있게 한다.
- `git diff --check`와 `npm run build`가 통과했다. 기존 FontAwesome 웹폰트, 청크 크기, Nitro 순환 의존성 경고만 출력됐다.

## 2026-07-28 ScenarioTimeline 도로통제 이벤트

- 도로통제 이벤트 타입은 기존 지도 편집 모드와 같은 `road_control` 값을 사용한다.
- 도로통제 이벤트의 시작·종료 시간은 각각 시뮬레이션 시작·종료 시간으로 고정한다.
- 시간 입력은 비활성화하고 범위 슬라이더는 숨긴다. 생성·수정 요청 직전에도 같은 시간 범위를 다시 적용한다.
- `git diff --check`와 `npm run build`가 통과했다. 기존 FontAwesome 웹폰트, 청크 크기, Nitro 순환 의존성 경고만 출력됐다.

## 2026-07-28 MapView 도로통제 모드 버튼

- `useEdge()`의 도로통제 활성 상태 ref와 선택 이벤트 타입 기반 computed를 구분해 이름 충돌을 피한다.
- `road_control` 이벤트는 도로관리 이벤트와 동일하게 도로·네트워크 제어 영역과 일방통행·도로통제 제어 영역을 표시한다.
- `git diff --check`와 `npm run build`가 통과했다. 기존 FontAwesome 웹폰트, 청크 크기, Nitro 순환 의존성 경고만 출력됐다.

## 2026-07-31 Edge 호버 화살표

- Maptalks의 `arrowStyle`과 `arrowPlacement`는 선 symbol이 아닌 geometry options이므로 `updateSymbol()` 대신 `config()`로 적용한다.
- 호버가 끝나면 `arrowStyle: null`로 되돌려 화살표가 선택 상태와 무관하게 남지 않도록 한다.
- `git diff --check`와 `npm run build`가 통과했다. 기존 Tailwind 설정, Browserslist, FontAwesome 웹폰트 경로, 청크 크기 경고만 출력됐다.
- 2026-08-04 SALT 출력 ZIP 다운로드는 기존 XML 생성·병합이 모두 성공한 뒤 `outputDir`의 전체 파일을 재귀적으로 JSZip에 추가하고, HTTP 응답 본문으로 반환한다. ZIP 내부 경로는 `outputDir` 기준 상대 경로를 유지한다.
- ZIP 응답은 `application/zip`과 `attachment; filename="${scenarioId}.zip"` 헤더를 설정한다. 파일 생성·압축 실패 시에는 기존처럼 빈 성공 응답을 반환하지 않고 HTTP 500을 반환한다.

## 2026-08-05 MapView 레이어 순서 조정

- Maptalks의 `map.getLayers()`는 베이스·내부 레이어를 제외한 현재 레이어를 z-index 오름차순으로 반환한다.
- 목록은 최상단 레이어가 첫 행이 되도록 반환값을 역순으로 표시하고, 드래그 결과는 다시 역순으로 `map.sortLayers()`에 전달해 첫 행이 가장 나중에 렌더되도록 한다.
- 레이어 생성·삭제 이벤트에 목록 갱신을 연결하고, 컴포넌트 해제 및 지도 재초기화 시 이벤트를 해제한다.
- `git diff --check`와 `npm run build`가 통과했다. 기존 Tailwind 설정 직렬화, Browserslist, FontAwesome 웹폰트 경로, 청크 크기 경고만 출력됐다.
- `git diff --check`와 `npm run build`가 통과했다. 기존 Tailwind 설정 직렬화, Browserslist, FontAwesome 웹폰트 경로, 청크 크기 경고만 출력됐다.

## 2026-08-21 region별 신호 XML 조회

- connection API와 동일하게 `regions` 배열을 기준으로 `config.mapTssPath` 아래의 `tss.[region].xml` 경로를 만든다.
- 프로젝트별 `signals.json`을 먼저 조회하는 기존 우선순위와 신호 응답 형식은 유지한다.
- 여러 지역에 같은 `nodeId`가 있으면 `regions` 배열 순서상 먼저 발견한 신호를 반환한다.
- 실제 `tss.gijang.xml`의 `1450000201` 조회에서 6개 phase와 `global_xml` source 응답을 확인했다.
- 임시 `gijang`, `test` fixture 두 파일을 `Promise.all`로 읽고 두 파일 모두에서 대상 신호가 검색됨을 확인했다.
- `git diff --check`와 `npm run build`가 통과했다. 기존 Tailwind 설정 직렬화, Browserslist, FontAwesome 웹폰트 경로, 청크 크기 경고만 출력됐다.
## 2026-09-17 원형 이벤트 드래그 반지름 표시

- 원형 이벤트를 추가하는 드래그 중에는 이벤트 영역 레이어에 임시 `LineString` 보조선과 `Label`을 함께 추가한다.
- 반지름은 Maptalks의 `computeLength` 결과를 1,000으로 나눠 소수 둘째 자리 `km`로 표시한다.
- 드래그 종료와 추가 모드 해제에서 공통으로 호출되는 기존 미리보기 정리 함수가 원·보조선·라벨을 함께 제거한다.
- `git diff --check`와 `npm run build`가 통과했다. 기존 Tailwind 설정, Browserslist, FontAwesome 웹폰트 경로 및 청크 크기 경고만 출력됐다.

## 2026-10-12 에이전트 원형 영역 드래그 반지름 표시

- 에이전트 출발·도착 영역은 기존 원형 미리보기와 동일한 `areaLayer`에 임시 보조선과 라벨을 추가해 원과 함께 렌더한다.
- 보조선 색상은 출발·도착 영역의 기존 심볼 색상을 재사용하고, 라벨은 중심과 현재 포인터의 중간에 `computeLength` 결과를 km 단위 소수 둘째 자리로 표시한다.
- 기존 공통 미리보기 정리 함수에서 세 임시 geometry를 함께 제거해 드래그 종료와 모드 해제 모두에 적용한다.
- `git diff --check`와 `npm run build`가 통과했다. 기존 Tailwind 설정 직렬화, Browserslist, FontAwesome 웹폰트 경로 및 청크 크기 경고만 출력됐다.

## 2026-10-14 양방향 edge 오프셋 CLI

- `cmd/offsetline/offsetedge.ts`는 역방향 node 쌍의 두 edge에 진행 방향 기준 오른쪽으로 같은 양수 오프셋을 적용한다. 역방향 edge는 지도 좌표상 반대편에 놓이므로 겹치지 않는다.
- 기본값은 3m이고 `--offset <meters>`로 지정할 수 있다. `--input`, `--output`도 지원하며 기본 출력 파일명은 입력 파일명에 `.offset.xml`을 붙인다.
- 샘플 변환에서 1,347쌍의 2,694개 edge가 오프셋됐고, 3,290개 edge와 모든 ID를 유지했다. `npm run build`가 통과했다.

## 2026-10-15 오프셋 miter 길이 제한

- `1451115200`은 약 6m 남쪽으로 진행한 뒤 64m 북쪽으로 되돌아가는 거의 역방향 세그먼트를 가진다. Turf의 무한 연장선 교점은 원본 꼭짓점에서 약 2.55km 떨어져 있어 3m 오프셋 shape를 약 5.18km로 늘린다.
- 원본 shape를 수정하지 않고 각 세그먼트에 Turf 오프셋을 적용한다. 인접 오프셋 선의 교점이 원래 꼭짓점에서 오프셋 거리의 4배인 12m를 넘으면 두 세그먼트 끝점을 잇는 bevel 조인으로 대체한다.
- 샘플 전체 변환에서 `1451115200`의 결과 shape 길이는 약 80.87m로 확인됐다. 기존 약 75.96m에서 정상적인 bevel 조인 길이만 더해졌으며, 기존 Turf 전체 LineString 결과의 약 5.18km 급증은 발생하지 않았다. `bun test cmd/offsetline/offsetedge.test.ts`와 `npm run build`가 통과했다.

## 2026-10-12 에이전트 다각형 영역 점 추가

- 예외사건과 동일하게 지도 클릭으로 꼭짓점을 누적하고, 세 점 이상일 때 첫 점의 핸들 또는 첫 점 20m 이내 클릭으로 다각형을 확정한다.
- 확정된 좌표 고리는 기존 `createAgentArea`의 `coordinates` 옵션으로 전달해 기존 영역 저장 형식을 그대로 사용한다.
- 원형·다각형 유형을 바꾸거나 출발·도착 추가 모드를 전환·해제하면 임시 원형 및 다각형 geometry를 모두 제거한다.
- `git diff --check`와 `npm run build`가 통과했다. 기존 Tailwind 설정 직렬화, Browserslist, FontAwesome 웹폰트 경로 및 청크 크기 경고만 출력됐다.

## 2026-10-12 사건별 지도 표시 토글

- 사건별 표시 상태는 서버에 저장하지 않고 현재 지도 편집 세션의 `useEvent` 상태로 관리한다.
- 전체 예외사건 레이어 표시 상태와 독립적으로 각 사건 geometry를 숨기거나 보이며, 숨긴 geometry의 펄스 애니메이션은 중지한다.
- 사건 목록의 눈 아이콘은 현재 표시 상태를 `aria-pressed`, 한국어 접근성 이름, 키보드 포커스 표시로 전달한다.
- `git diff --check`와 `npm run build`가 통과했다. 기존 Tailwind 설정 직렬화, Browserslist, FontAwesome 웹폰트 경로 및 청크 크기 경고만 출력됐다.
- UI 정적 감사는 이번 변경과 무관한 `pages/about.vue`의 빈 `#` 링크 3건으로 실패했다.

## 2026-10-01 접근제어 전체 링크 검색

- 접근제어 생성 API는 단일 `config.linkInputFile`만 읽고 있어 분할된 XML 링크 파일을 검색하지 못했다.
- edges API와 같은 `getTree()` 공간 인덱스의 `all()` 결과를 기존 도형 필터의 입력으로 사용한다. 도형 포함·진입·이탈 판정과 저장 형식은 변경하지 않는다.
- `git diff --check`와 `npm run build`가 통과했다. 기존 Tailwind 설정 직렬화, Browserslist, FontAwesome 웹폰트 경로 및 청크 크기 경고만 출력됐다.
# 2026-11-05 노드 병합 지역 필터

- 시나리오 지역의 `code`를 접두사로 사용하며, 지역 코드가 없거나 선택 지역이 없으면 노드를 포함하지 않는다.
- 이벤트 노드의 지역 코드는 기존 XML 변환과 같이 `DONG_CD`, `ADM_CD` 순서로 사용한다. 수정된 노드는 필터 적용 전 ID로 원본을 대체한다.
- 지역 접두사, 수정 및 추가 노드, 코드 누락, 빈 지역에 대한 임시 fixture 검증과 `npm run build`가 통과했다.
# 2026-11-05 링크 병합 지역 필터

- 노드 병합과 같은 지역 코드 접두사 기준과 이벤트 ID 대체 순서를 적용한다. geometry가 없는 이벤트 링크는 기존처럼 제외한다.
- 지역 접두사와 수정·추가 링크, 코드 및 geometry 누락, 빈 지역에 대한 임시 fixture 검증과 `npm run build`가 통과했다.
# 2026-11-05 신호 병합 노드 필터

- 최종 노드 XML에 포함된 원본 및 이벤트 노드의 ID를 반환하고 신호 병합에 전달한다.
- 원본 및 이벤트 신호의 nodeID가 반환된 노드 ID 중 하나로 시작하면 포함한다. 빈 목록은 신호를 포함하지 않는다.
- 노드 ID 반환과 접두사 일치, 수정·추가 신호, ID 누락 및 빈 목록에 대한 임시 fixture 검증과 `npm run build`가 통과했다.
# 2026-11-13 노드별 연결 정보 생성

- 계획은 연결의 진입 링크 도착 노드와 진출 링크 출발 노드를 비교하고, 노드 XML에서 확인한 후 노드별 JSON을 생성하는 것이다.
- 실제 입력은 `links/`, `connections/`, `nodes/`에 분산되어 있다. 전체 98,555개 연결의 두 링크는 모두 동일한 노드에서 만나며 해당 노드는 노드 XML에 존재한다.
- 입력 기본 경로는 지정된 외부 map_xml 디렉터리이며, 출력은 현재 디렉터리의 `conn_by_node.json`이다. 입력 디렉터리와 출력 경로는 인자로 바꿀 수 있다.
- 대용량 XML은 saxes 스트리밍 파서로 처리한다. 결과 11,525개 노드와 98,555개 연결을 별도 XML 파싱 결과와 비교했고, 불일치 연결 오류 및 빌드를 확인했다.
# 2026-11-13 연결 API 노드별 JSON 대체 조회

- 기존 시나리오 연결은 빈 배열을 포함해 우선하고, XML 연결이 없거나 XML 읽기에 실패하면 `config.dataPath/conn_by_node.json`을 조회한다.
- JSON 파일이나 해당 노드가 없으면 기존처럼 빈 배열을 반환한다.
- 시나리오 및 XML 우선순위, JSON 대체, XML 읽기 실패, JSON 파일과 노드 누락을 임시 fixture로 검증했고 `npm run build`가 통과했다.
# 2026-11-13 무신호 교차로 신호 편집

- 연결의 `tl` 유무를 신호 존재 여부로 사용한다. 무신호 교차로는 신호 추가 전 단계 표시와 신호 저장을 하지 않는다.
- 지도 커넥터 로딩에서 원본 `tl`을 보존하고 신호 추가 후 저장할 때 연결에 노드 ID와 연결 인덱스를 기록한다.
- 임시 컴포넌트 및 저장 fixture로 무신호, 추가, 노드 전환, 기존 신호, 저장 요청을 검증했고 `npm run build`가 통과했다.
# 2026-11-13 edge 오프셋 형상 개선

- 계획은 중복점과 짧은 역방향 잡음을 정리한 뒤 지역 평면 좌표에서 오프셋하고 경위도로 되돌리는 것이다.
- 짧은 구간은 최대 1m 및 오프셋 거리의 1/4 이하이고 인접한 더 긴 구간과 역방향일 때만 정리한다. 실제 도로 형상의 변경을 제한하기 위한 경험적 기준이다.
- edge 첫 좌표 위도의 국소 등거리 근사로 미터 좌표를 계산한다. 넓은 지역의 장거리 선에는 근사 오차가 생길 수 있다.
- 양방향 쌍은 두 형상 모두 계산한 후 교체한다. 테스트 7개가 통과했고 실제 XML에서 18,333쌍을 변환해 NaN이 없음을 확인했다.
# 2026-11-13 연결 신호 여부 설정

- `isTL`은 노드별 연결 정보에 저장한다. 기존 데이터에 값이 없으면 연결의 `tl` 유무로 초기화한다.
- 기존 연결 조회 배열 응답은 유지하고 편집기에서 메타데이터를 요청한다. `isTL`이 false이면 기존 신호 데이터를 삭제하지 않고 신호 편집을 비활성화한다.
- 체크 전환과 저장 페이로드, 빈 연결, 기존 `tl` 호환 및 API 응답을 임시 fixture로 검증했고 `npm run build`가 통과했다.
# 2026-11-13 edge 끝부분 역방향 돌출

- 계획은 원본 양 끝점을 유지하면서 끝부분의 짧은 역방향 돌출을 제거하고 오프셋 결과를 검증하는 것이다.
- 끝 구간이 오프셋 거리의 2배 이하이고 인접 구간보다 3배 이상 짧으며 역방향일 때만 인접 내부 점을 제거한다. 길이 기준은 제공된 사례를 처리하기 위한 경험적 제한이다.
- 제공된 좌표의 양방향, 긴 역방향 구간 및 기존 사례를 포함한 테스트 9개가 통과했다.
