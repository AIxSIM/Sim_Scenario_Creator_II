<template>
  <div>
    <!-- 메뉴바 Level #1 -->
    <div class="bg-slate-800 px-3 py-2 flex justify-between items-center z-[60]">

      <!-- Top Menu Left: Title and Information -->
      <div class="flex gap-1 items-center">
        <!-- <div class="relative flex items-center justify-center w-10 h-10 rounded-2xl bg-indigo-500/30 group">
          <i class="pi pi-cog text-xl text-white group-hover:animate-spin"></i>
          <div class="absolute -inset-1 bg-indigo-500 rounded-2xl blur opacity-20 group-hover:opacity-40 transition-opacity"></div>
        </div> -->
        <div class="flex flex-col leading-tight">
        </div>
        <!-- Logo & Title Section -->
        <div class="">
          <div class="flex flex-col gap-0">
            <div class="text-[10px] uppercase tracking-wide font-bold text-indigo-400/90 flex items-center gap-1">
              <span class="w-1 h-3 rounded bg-indigo-200/50"></span>
              <span class="bg-indigo-500/20 px-1 rounded text-[10px]">{{ scenarioEventTypeLabel(scenario?.eventType) }}</span> 시나리오
            </div>
            <div class="font-black text-white tracking-tight text-sm">
              <span>{{ scenario?.title || scenario?.name || 'Untitled Project' }}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Top Menu Center: Action Buttons -->
      <div class="flex gap-2 items-center ">
        <div class="flex items-center min-w-max gap-1">
          <button @click="openRegionSelection()" class="group h-8 px-2 rounded-lg bg-slate-600/50 border-slate-700/50 text-slate-300 text-xs font-black uppercase tracking-wider hover:bg-slate-700 hover:text-white transition-all duration-300 flex items-center gap-2 active:scale-95" >
            <i class="pi pi-map-marker transition-transform group-hover:scale-150"></i>
            <span>지역선택</span>
          </button>

          <button @click="visibleScenarioUpdateModal = true" class="group h-8 px-2 rounded-lg bg-slate-600/50 border-slate-700/50 text-slate-300 text-xs font-black uppercase tracking-wider hover:bg-slate-700 hover:text-white transition-all duration-300 flex items-center gap-2 active:scale-95">
            <i class="pi pi-cog text-[11px] transition-transform group-hover:scale-150"></i>
            <span>설정</span>
          </button>

          <!-- 대피소 관련 버튼들 -->
          <div class="flex gap-1 items-center">
            <button @click="activeMenu = 'menu_shelter'; isMultitabPanelVisible = true; !isShelterAddMode && toggleShelterAddMode()"
              class="px-3 h-8 rounded-lg text-xs font-bold transition-all flex items-center gap-2"
              :class="isMultitabPanelVisible && activeMenu === 'menu_shelter'
                ? 'bg-indigo-600 text-white border border-indigo-500 shadow-lg shadow-indigo-600/20'
                : 'bg-indigo-600/20 text-indigo-400 border border-indigo-500/30 hover:bg-indigo-600 hover:text-white'"
              v-if="!activeExclusiveMode">
              <!-- <FontAwesomeIcon icon="fa fa-person-shelter" /> -->
              <i class="pi pi-warehouse"></i>
              대피소
            </button>
          </div>

          <div class="flex gap-1 items-center">
            <button @click="startEventAreaAddMode"
              class="px-3 h-8 rounded-lg text-xs font-bold transition-all flex items-center gap-2"
              :class="isMultitabPanelVisible && activeMenu === 'menu_event'
                ? 'bg-indigo-600 text-white border border-indigo-500 shadow-lg shadow-indigo-600/20'
                : 'bg-indigo-600/20 text-indigo-400 border border-indigo-500/30 hover:bg-indigo-600 hover:text-white'"
              v-if="!activeExclusiveMode">
              <i class="pi pi-exclamation-triangle"></i>
              예외사건관리
            </button>

            <label class="h-8 px-3 rounded-lg text-xs font-bold transition-all flex items-center gap-2 bg-indigo-600/20 text-indigo-400 border border-indigo-500/30 cursor-pointer hover:bg-indigo-600 hover:text-white">
              <input
                type="checkbox"
                class="h-4 w-4 accent-indigo-600"
                :checked="!isEventLayerHide"
                @change="toggleEventLayer"
              />
              예외사건
            </label>
          </div>

          <button
            @click="exportScenario"
            class="group h-8 px-2 rounded-lg bg-slate-600/50 border-slate-700/50 text-slate-300 text-xs font-black uppercase tracking-wider hover:bg-slate-700 hover:text-white transition-all duration-300 flex items-center gap-2"
            v-tooltip.top="{ value: '시나리오 파일을 생성하고 다운로드 합니다.', escape: false, class: 'w-60! text-xs' }"
          >

            <i class="pi pi-download group-hover:scale-150"></i> 내보내기
          </button>

        </div>
      </div>

      <!-- Top Menu Right: Action Buttons -->
      <div class="flex items-center">
        <button
          class="text-sm font-bold transition-all flex items-center gap-2 bg-indigo-600/20 text-indigo-400 cursor-pointer hover:text-red-500"
          title="나가기"
          @click="exitScenario"
        >
          <i class="pi pi-sign-out"></i>
        </button>
        <!-- <Popover ref="exitPopover">
          <div class="w-64">
            <div class="flex items-center gap-2 font-semibold text-slate-700">
              <i class="pi pi-sign-out text-indigo-400"></i>
              <span>나가기</span>
            </div>
            <p class="mt-2 mb-0 text-sm text-slate-700">
              현재 시나리오 편집 화면에서 나가시겠습니까?
            </p>
            <div class="mt-4 flex justify-end gap-2">
              <Button
                type="button"
                severity="secondary"
                variant="outlined"
                size="small"
                @click="hideExitPopover"
              >
                취소
              </Button>
              <Button type="button" size="small" @click="exitScenario">
                나가기
              </Button>
            </div>
          </div>
        </Popover> -->
      </div>
    </div>

    <!-- 메뉴바 Level #2 -->
    <div class="bg-slate-900 backdrop-blur-sm border-b border-slate-800/40 px-2 py-2 flex justify-center items-center gap-10 w-full" >
      <!-- <div class="flex gap-2 items-center">
        <div v-if="!currentEvent" class="text-xs text-indigo-500/90 rounded flex items-center gap-1 p-1">
          선택된 이벤트 없음
        </div>
        <div v-else class="text-xs font-black flex items-center gap-2">
          <span class="px-2 py-1 rounded text-xs tracking-wider font-black bg-indigo-600/60 text-slate-200 ">
            {{ currentEvent.title }}
          </span>
        </div>
      </div> -->
      <div class="flex gap-2 items-center">
        <span v-if="currentEvent" class="px-2 py-1.5 rounded text-xs tracking-wider font-black text-slate-200 ">
          {{ currentEvent?.title }}
        </span>
        <span v-else class="px-2 py-1.5 rounded text-xs tracking-wider font-black text-red-400 ">
          선택된 이벤트 없음
        </span>
        <!-- 도로관리 관련 버튼들 -->
        <div v-if="isRoadManagementMode && (!activeExclusiveMode || (activeExclusiveMode && ['road', 'node', 'road_control', 'oneway'].includes(activeExclusiveMode)))" class="flex gap-2 items-center">
          <button @click="toggleAddNodeMode"
            class="px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-2 border " :class="[
              activeExclusiveMode === 'node'
                ? 'bg-indigo-600 text-white border-indigo-500 shadow-lg shadow-indigo-600/20'
                : 'bg-indigo-600/20 text-indigo-400 border-indigo-500/30 hover:bg-indigo-600 hover:text-white'
            ]" v-if="!activeExclusiveMode">
            <FontAwesomeIcon icon="fa fa-traffic-light" />
            교차로
          </button>

          <div v-if="activeExclusiveMode && activeExclusiveMode === 'node'" class="text-xs flex items-center gap-2">
            <div
              class="px-3 py-1 rounded-lg text-xs font-bold transition-all flex items-center gap-2 border bg-indigo-600 text-white border-indigo-500 shadow-lg shadow-indigo-600/20">
              지도위에 특정 위치를 클릭하면 교차로가 생성됩니다.
            </div>
          </div>

          <button @click="toggleAddLinkMode"
            class="px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-2 border " :class="[
              activeExclusiveMode === 'road'
                ? 'bg-indigo-600 text-white border-indigo-500 shadow-lg shadow-indigo-600/20'
                : 'bg-indigo-600/20 text-indigo-400 border-indigo-500/30 hover:bg-indigo-600 hover:text-white'
            ]" v-if="!activeExclusiveMode">
            <FontAwesomeIcon icon="fa fa-lines-leaning" />
            링크
          </button>
          <div v-if="activeExclusiveMode && activeExclusiveMode === 'road'"
            class="px-3 py-1 rounded-lg text-xs font-bold flex items-center gap-2 border transition-all bg-indigo-600 text-white border-indigo-500 shadow-lg shadow-indigo-600/20">
            두 개의 노드를 순서대로 클릭하면 링크가 생성됩니다.
          </div>

          <div v-if="activeExclusiveMode === 'road_control'"
            class="px-3 py-1 rounded-lg text-xs font-bold flex items-center gap-2 border bg-rose-600 text-white border-rose-500 shadow-lg shadow-rose-600/20">
            링크를 클릭하면 도로 통제 상태가 변경됩니다.
          </div>

            <button v-if="activeExclusiveMode === 'road_control'" @click="resetBlockedEdges"
            class="px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-2 bg-indigo-600/20 text-indigo-400 border border-indigo-500/30 hover:bg-indigo-600 hover:text-white">
            <i class="pi pi-refresh"></i>
            차단목록 초기화
          </button>

        </div>

        <!-- 도로통제 트랙 버튼들 -->
        <div class="flex gap-2 items-center" v-if="isRoadControlMode && (!activeExclusiveMode || ['event', 'oneway', 'road_control', 'uturn'].includes(activeExclusiveMode))">
          <!-- 일방통행 버튼 -->
          <button @click="toggleOnewayMode"
            class="px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-2 border " :class="[
              activeExclusiveMode === 'oneway'
                ? 'bg-sky-600 text-white border-sky-500 shadow-lg shadow-sky-600/20'
                : 'bg-sky-600/20 text-sky-400 border-sky-500/30 hover:bg-sky-600 hover:text-white'
            ]" v-if="!activeExclusiveMode">
            <FontAwesomeIcon icon="fa fa-arrow-right" />
            일방통행 모드
          </button>

          <div v-if="activeExclusiveMode && activeExclusiveMode === 'oneway'"
            class="flex items-center gap-3 bg-sky-900/30 rounded-lg border border-sky-500/30 px-3 py-1">
            <span class="text-xs font-bold text-sky-300 whitespace-nowrap">선택: {{ onewaySelectedCount }}</span>
            <span v-if="onewayReverseCount > 0"
              class="text-[10px] font-bold text-emerald-400 whitespace-nowrap">
              반대방향 {{ onewayReverseCount }}개 발견
            </span>
            <span v-else class="text-[10px] text-sky-500 whitespace-nowrap">반대방향 없음</span>
            <button @click="completeOnewayMode"
              class="px-3 py-1 rounded-lg text-xs font-black bg-sky-600 text-white hover:bg-sky-500 transition-all">
              완료
            </button>
          </div>

          <!-- 도로통제 버튼 -->
          <button @click="toggleRoadControlMode"
            class="px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-2 border" :class="[
              activeExclusiveMode === 'road_control'
                ? 'bg-rose-600 text-white border-rose-500 shadow-lg shadow-rose-600/20'
                : 'bg-rose-600/20 text-rose-400 border-rose-500/30 hover:bg-rose-600 hover:text-white'
            ]" v-if="!activeExclusiveMode" >
            <i class="pi pi-ban"></i>
            도로통제 모드
          </button>

          <!-- 유턴 버튼 -->
          <button @click="toggleUturnMode"
            class="px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-2 border" :class="[
              activeExclusiveMode === 'uturn'
                ? 'bg-amber-600 text-white border-amber-500 shadow-lg shadow-amber-600/20'
                : 'bg-amber-600/20 text-amber-400 border-amber-500/30 hover:bg-amber-600 hover:text-white'
            ]" v-if="!activeExclusiveMode">
            <i class="pi pi-replay"></i>
            유턴 모드
          </button>

          <div v-if="activeExclusiveMode === 'uturn'"
            class="flex items-center gap-3 bg-amber-900/30 rounded-lg border border-amber-500/30 px-3 py-1">
            <span class="text-xs font-bold text-amber-300 whitespace-nowrap">선택: {{ uturnSelectedCount }}</span>
            <span v-if="selectedUturnLink" class="text-xs font-bold text-amber-300 whitespace-nowrap">
              최근 링크: {{ selectedUturnLink.linkId }}
            </span>
            <span v-else class="text-xs text-amber-500 whitespace-nowrap">링크를 선택하거나 완료하세요.</span>
            <span v-if="oppositeUturnLink" class="text-[10px] font-bold text-emerald-400 whitespace-nowrap">
              반대편: {{ oppositeUturnLink.linkId }}
            </span>
            <span v-else-if="selectedUturnLink" class="text-[10px] text-rose-400 whitespace-nowrap">
              반대편 링크 없음
            </span>
            <button @click="completeUturnMode"
              class="px-3 py-1 rounded-lg text-xs font-black bg-amber-600 text-white hover:bg-amber-500 transition-all">
              완료
            </button>
          </div>

          <div v-if="activeExclusiveMode && activeExclusiveMode === 'road_control'" class="text-xs text-slate-500">
            통제할 링크를 토글해서 설정합니다.
          </div>
        </div>

        <!-- 교통수요관리 트랙 버튼들 -->
        <div class="flex gap-2 items-center" v-if="isTrafficDemandMode">
          <div
            v-if="(!activeExclusiveMode || activeExclusiveMode === 'agent_area' || activeExclusiveMode === 'arrival_area')"
            class="flex gap-1 items-center"
          >
            <div class="flex items-center gap-2" v-if="isAgentStartAreaAddMode || isAgentArrivalAreaAddMode">
              <span class="text-[12px] font-bold text-slate-500 uppercase tracking-tighter">영역 타입</span>
              <div class="flex bg-slate-800/50 p-1 rounded-xl border border-slate-700/50 gap-1">
                <button v-for="mode in agentAddModes" :key="mode.code"
                  @click="agentAddMode = mode; agentAreaType = mode"
                  class="px-3 py-1 rounded-lg text-[10px] font-black uppercase transition-all duration-300" :class="agentAddMode.code === mode.code
                    ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/20'
                    : 'text-slate-500 hover:text-slate-300 hover:bg-slate-700/50'">
                  {{ mode.name }}
                </button>
              </div>
            </div>

            <button v-if="!activeExclusiveMode && ['circle', 'polygon', 'ellipse'].includes(agentAddMode.code)"
              @click="toggleAreaAddMode"
              class="px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-2 bg-indigo-600/20 text-indigo-400 border border-indigo-500/30 hover:bg-indigo-600 hover:text-white">
              <i class="pi pi-directions"></i>
              출발영역
            </button>

            <button v-if="!activeExclusiveMode && ['circle', 'polygon', 'ellipse'].includes(agentAddMode.code)"
              @click="toggleArrivalAreaAddMode"
              class="px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-2 bg-emerald-600/20 text-emerald-400 border border-emerald-500/30 hover:bg-emerald-600 hover:text-white">
              <i class="pi pi-flag"></i>
              도착영역
            </button>

          </div>


          <!-- 에이전트 관련 버튼들 -->
          <div class="flex gap-2 items-center" v-if="isTrafficDemandMode && (!activeExclusiveMode || activeExclusiveMode === 'agent')">
            <button v-if="!activeExclusiveMode" @click="toggleAgentAddMode2"
              class="px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-2 bg-indigo-600/20 text-indigo-400 border border-indigo-500/30 hover:bg-indigo-600 hover:text-white">
              <FontAwesomeIcon icon="fa fa-car" />
              에이전트
            </button>

            <div v-if="isAgentAddMode"
              class="flex items-center gap-1.5 bg-slate-900/60 p-1 rounded-xl border border-slate-800/50 ml-2">
              <div class="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-indigo-500/10 border border-indigo-500/20">
                <span class="text-[9px] font-black uppercase text-indigo-400 bg-indigo-500/10 px-1.5 py-0.5 rounded">From</span>
                <span class="text-xs font-bold text-slate-200">
                  <template v-if="startElement">
                    {{ startElement.type === 'dong' ? startElement.area?.dongName : (startElement.type === 'link' ?
                      startElement.linkId : '영역') }}

                      {{startElement.start}}
                  </template>
                  <span v-else class="text-slate-500 italic">Select origin...</span>
                </span>
                <button v-if="startElement" @click="startElement = null" class="text-slate-400 hover:text-rose-400">
                  <i class="pi pi-times text-[10px]"></i>
                </button>
              </div>

              <div class="text-slate-600"><i class="pi pi-arrow-right text-[10px]"></i></div>

              <div class="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20">
                <span class="text-[9px] font-black uppercase text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded">To</span>
                <span class="text-xs font-bold text-slate-200">
                  <template v-if="endElement">{{ endElement.name || '영역' }}</template>
                  <span v-else class="text-slate-500 italic">Select dest...</span>
                </span>
                <button v-if="endElement" @click="endElement = null" class="text-slate-400 hover:text-rose-400"><i
                    class="pi pi-times text-[10px]"></i></button>
              </div>

              <div class="flex items-center">
                <button v-if="startElement && endElement" @click="showAgentModal2 "
                  class="ml-2 px-4 py-2.5 rounded-lg bg-indigo-600 text-white text-xs font-black shadow-lg shadow-indigo-500/30 hover:scale-105 active:scale-95 transition-all">
                  에이전트 생성
                </button>
              </div>

            </div>
          </div>
        </div>


        <!-- 연결성 검증 버튼 및 UI -->
        <div class="flex gap-2 items-center" v-if="isRoadManagementMode && (!activeExclusiveMode || activeExclusiveMode === 'validate')">
          <!-- 진입 버튼 -->
          <button v-if="!activeExclusiveMode" @click="toggleValidationMode(getMap() || undefined)"
            class="px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-2 bg-violet-600/20 text-violet-400 border border-violet-500/30 hover:bg-violet-600 hover:text-white">
            <i class="pi pi-check-circle"></i>
            연결성 검증
          </button>

          <!-- 검증 모드 활성 시 UI -->
          <div v-if="isValidationMode"
            class="flex items-center gap-2 bg-slate-900/60 backdrop-blur-sm p-1.5 rounded-2xl border border-violet-500/20 shadow-[0_0_20px_rgba(139,92,246,0.15)]">

            <!-- 안내 텍스트 -->
            <span class="text-[9px] font-black uppercase tracking-widest text-violet-400 px-1.5">
              <i class="pi pi-info-circle mr-1"></i>노드 클릭으로 선택
            </span>

            <!-- 시작 노드 -->
            <div class="flex items-center gap-2 px-3 py-1.5 rounded-xl border transition-all"
              :class="startNodeGeo ? 'bg-indigo-500/15 border-indigo-500/40 shadow-[0_0_10px_rgba(99,102,241,0.2)]' : 'bg-slate-800/50 border-slate-700/40'">
              <span class="w-5 h-5 rounded-lg flex items-center justify-center text-[9px] font-black"
                :class="startNodeGeo ? 'bg-indigo-600 text-white' : 'bg-slate-700 text-slate-500'">S</span>
              <span class="text-xs font-bold font-mono"
                :class="startNodeGeo ? 'text-indigo-300' : 'text-slate-500 italic'">
                {{ startNodeGeo ? startNodeGeo.getProperties()?.NODE_ID : '시작 노드...' }}
              </span>
              <button v-if="startNodeGeo" @click="setStartNode(null); highlightSelectedNodes(getMap())"
                class="w-4 h-4 flex items-center justify-center text-slate-500 hover:text-rose-400 transition-colors">
                <i class="pi pi-times text-[9px]"></i>
              </button>
            </div>

            <i class="pi pi-arrow-right text-[10px] text-violet-500/60"></i>

            <!-- 종료 노드 -->
            <div class="flex items-center gap-2 px-3 py-1.5 rounded-xl border transition-all"
              :class="endNodeGeo ? 'bg-emerald-500/15 border-emerald-500/40 shadow-[0_0_10px_rgba(16,185,129,0.2)]' : 'bg-slate-800/50 border-slate-700/40'">
              <span class="w-5 h-5 rounded-lg flex items-center justify-center text-[9px] font-black"
                :class="endNodeGeo ? 'bg-emerald-600 text-white' : 'bg-slate-700 text-slate-500'">E</span>
              <span class="text-xs font-bold font-mono"
                :class="endNodeGeo ? 'text-emerald-300' : 'text-slate-500 italic'">
                {{ endNodeGeo ? endNodeGeo.getProperties()?.NODE_ID : '종료 노드...' }}
              </span>
              <button v-if="endNodeGeo" @click="setEndNode(null); highlightSelectedNodes(getMap())"
                class="w-4 h-4 flex items-center justify-center text-slate-500 hover:text-rose-400 transition-colors">
                <i class="pi pi-times text-[9px]"></i>
              </button>
            </div>

            <!-- 검색 버튼 -->
            <button v-if="startNodeGeo && endNodeGeo" @click="executePathValidation" :disabled="isSearching"
              class="px-4 py-1.5 rounded-xl text-xs font-black transition-all flex items-center gap-2 shadow-lg active:scale-95"
              :class="isSearching
                ? 'bg-slate-700 text-slate-400 cursor-not-allowed'
                : 'bg-violet-600 text-white shadow-violet-600/30 hover:bg-violet-500 hover:scale-105'">
              <i class="pi" :class="isSearching ? 'pi-spin pi-spinner' : 'pi-search'"></i>
              {{ isSearching ? '검증 중...' : '경로 검증' }}
            </button>

            <!-- 결과 요약 (검색 후) -->
            <div v-if="validationResult && validationResult.found"
              class="flex items-center gap-2 px-3 py-1.5 rounded-xl border" :class="validationResult.brokenNodeIds.length === 0
                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                : 'bg-rose-500/10 border-rose-500/30 text-rose-400'">
              <i class="pi text-xs"
                :class="validationResult.brokenNodeIds.length === 0 ? 'pi-check-circle' : 'pi-times-circle'"></i>
              <span class="text-[10px] font-black">
                {{ validationResult.brokenNodeIds.length === 0
                  ? `전구간 연결 (${validationResult.pathNodeIds.length}노드)`
                  : `${validationResult.brokenNodeIds.length}개 교차로 불통` }}
              </span>
            </div>
            <div v-else-if="validationResult && !validationResult.found"
              class="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-400">
              <i class="pi pi-exclamation-triangle text-xs"></i>
              <span class="text-[10px] font-black">경로 없음</span>
            </div>

            <!-- 종료 버튼 -->
            <button @click="toggleValidationMode(getMap() || undefined)"
              class="ml-1 w-7 h-7 flex items-center justify-center rounded-lg bg-slate-800 text-slate-400 hover:bg-rose-500/20 hover:text-rose-400 border border-slate-700 transition-all">
              <i class="pi pi-times text-[10px]"></i>
            </button>
          </div>
        </div>

        <!-- 대피소 관련 버튼들 -->
        <div v-if="isShelterAddMode" class="flex items-center gap-2">
          <div class="flex items-center bg-slate-800/50 p-1 rounded-xl border border-slate-700/50 gap-2 w-max px-2">
            <span class="text-xs text-indigo-400/80">링크검색범위</span>
            <div class="w-max flex items-center gap-1">
              <button v-for="range in linkSearchRange" :key="range.code" @click="selectedSearchLinkRange = range"
                class="px-1 py-1 rounded-lg text-[10px] font-black uppercase transition-all duration-300"
                :class="selectedSearchLinkRange.code === range.code
                  ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/20'
                  : 'text-slate-500 hover:text-slate-300 hover:bg-slate-700/50'"
              >
                {{ range.name }}
              </button>
            </div>
          </div>
          <div class="flex bg-slate-800/40 rounded-lg border border-slate-700/50 p-1 w-max" >
            <input :key="inputKey" type="file" @change="handleSheltersFile" accept=".csv"
              class="text-xs text-slate-400 file:mr-2 file:py-1 file:px-1 file:rounded-md file:border-0 file:text-[10px] file:font-black file:uppercase file:bg-indigo-500/10 file:text-indigo-400 hover:file:bg-indigo-500/20 transition-all cursor-pointer" />
          </div>
        </div>

        <!-- 예외사건 관련 버튼들 -->
        <div v-if="isEventAreaAddMode" class="flex items-center gap-2">
          <div v-if="isEventAreaAddMode" class="px-2 py-1 rounded-lg text-xs font-bold transition-all bg-indigo-600/30 text-white ">
          영역추가모드
          </div>
          <div class="flex items-center gap-2" v-if="isEventAreaAddMode">
            <span class="text-[12px] font-bold text-slate-500 uppercase tracking-tighter">영역 타입</span>
            <div class="flex bg-slate-800/50 p-1 rounded-xl border border-slate-700/50 gap-1">
              <button
                v-for="mode in eventAreaModes.filter((mode) => ['circle', 'polygon'].includes(mode.code))"
                :key="mode.code"
                @click="selectEventAreaType(mode.code)"
                class="px-3 py-1 rounded-lg text-[10px] font-black uppercase transition-all duration-300"
                :class="eventAreaType.code === mode.code
                  ? 'bg-amber-500 text-black shadow-lg shadow-amber-500/20'
                  : 'text-slate-500 hover:text-slate-300 hover:bg-slate-700/50'"
              >
                {{ mode.name }}
              </button>
            </div>
          </div>
        </div>
      </div>

      <div></div>

    </div>

    <!-- 메인 컨텐츠 -->
    <div class="relative flex-1 px-2 bg-[#0f172a] overflow-hidden">
      <!-- Map Container -->
      <div
        id="map"
        ref="mapContainer"
        @wheel="onWheel"
        class="map rounded-[1rem] overflow-hidden border border-slate-800 shadow-[inset_0_0_20px_rgba(0,0,0,0.5)] bg-slate-900"
      > </div>

      <!-- 선택 링크 상세정보 팝업 -->
      <MapEdgeDetailPopup
        v-if="selectedMapEdge && selectedEdgePosition"
        :edge="selectedMapEdge"
        :position="selectedEdgePosition"
        :scenario-id="scenarioId"
        :current-event-id="currentEventId"
        @close="closeSelectedEdge"
        @edit="editSelectedEdge"
        @delete="deleteSelectedEdge"
      />

      <!-- 이벤트 영역 컨텍스트 작업 팝업 -->
      <MapEventDetailPopup
        v-if="selectedEventArea && selectedEventPosition"
        :area="selectedEventArea"
        :position="selectedEventPosition"
        @close="closeSelectedEventArea"
        @action="runSelectedEventAction"
      />

      <!-- 선택 노드 상세정보 팝업 -->
      <MapNodeDetailPopup
        v-if="selectedMapNode && selectedNodePosition"
        :node="selectedMapNode"
        :position="selectedNodePosition"
        :current-event-id="currentEventId"
        @close="closeSelectedNode"
        @edit="editSelectedNode"
        @delete="deleteSelectedNode"
      />
      <div class="absolute
        inset-y-0 left-2 z-40
        min-w-80 max-w-96- w-1/4 h-[calc(100vh-120px)]
        p-1
        transform-gpu
        transition-[transform,opacity]
        duration-500
        ease-[cubic-bezier(0.22,1,0.36,1)]
        will-change-transform
      "
        :class="isScenarioTimelineVisible ? 'translate-x-0 opacity-100' : '-translate-x-[calc(100%+0.5rem)] pointer-events-none'"
      >
        <ScenarioTimeline v-if="scenarioId"
          @select="handleScenarioEventSelected"
          @delete="handleScenarioEventDelete"
          :selected-event-id="currentEventId || ''"
          :scenario-id="scenarioId"
          :scenario-start-time="scenario?.startTime"
          :scenario-end-time="scenario?.endTime"
        />
        <div v-else class="text-sm text-red-500 font-bold bg-slate-600 p-2 rounded-lg">
          No scenario is selected...
        </div>
      </div>

      <button
        class="group absolute top-2 z-50 flex size-8 items-center justify-center rounded-lg border border-slate-600 bg-slate-800/90 text-slate-200 shadow-lg backdrop-blur-md transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-[left] hover:bg-slate-700 hover:text-white"
        :style="{ left: isScenarioTimelineVisible ? 'max(20.75rem, calc(25vw + 0.75rem))' : '0.5rem' }"
        :title="isScenarioTimelineVisible ? '타임라인 숨기기' : '타임라인 보이기'"
        @click="isScenarioTimelineVisible = !isScenarioTimelineVisible"
      >
        <i class="pi text-xs transition-transform duration-500 group-hover:scale-150" :class="isScenarioTimelineVisible ? 'pi-angle-double-left' : 'pi-angle-double-right'"></i>
      </button>


      <!-- Multi-Tabs (대피소, 사건, 에이전트, 영역) -->
      <div class="absolute inset-y-0 -right-2 z-50 p-1 flex items-start transition-all duration-500 ease-in-out h-[calc(100vh-120px)]"
        :class="isMultitabPanelVisible ? 'translate-x-0' : 'translate-x-[400px]'"
      >
        <button @click="isMultitabPanelVisible = !isMultitabPanelVisible"
          class="mt-1 mr-2 flex size-8 items-center justify-center rounded-lg border border-slate-600 bg-slate-800/90 text-slate-200 shadow-lg backdrop-blur-md transition-all duration-300 hover:bg-slate-700 hover:text-white pointer-events-auto group"
          :title="isMultitabPanelVisible ? '멀티탭 패널 숨기기' : '멀티탭 패널 보이기'"
        >
          <i class="pi text-xs transition-transform duration-500 group-hover:scale-150" :class="isMultitabPanelVisible ? 'pi-angle-double-right' : 'pi-angle-double-left'"></i>
        </button>

        <!-- Main Tab Content Wrapper -->
        <div class="w-[400px] h-[calc(100vh-120px)] flex flex-col pr-4 pointer-events-auto">
          <!-- Main Tab Controls -->
          <div class="bg-slate-700 backdrop-blur-xl p-1.5 rounded-t-2xl border-t border-l border-r border-slate-700/50 flex gap-1">
            <div v-for="tab in [
              { id: 'menu_shelter', label: '대피소', count: shelters.length, icon: 'pi-building', color: 'emerald' },
              { id: 'menu_event', label: '사건', count: eventList.length, icon: 'pi-exclamation-triangle', color: 'amber' },
              { id: 'menu_agent', label: '에이전트', count: agents.length, icon: 'pi-users', color: 'indigo' },
              { id: 'menu_area', label: '영역', count: agentStartAreas.length, icon: 'pi-map', color: 'rose' }
              ]"
              :key="tab.id" @click="activeMenu = tab.id"
              class="hover:cursor-pointer flex-1 flex flex-col items-center bg-slate-600 py-3 rounded-xl transition-all duration-500 gap-1.5 relative group overflow-hidden"
              :class="[
                activeMenu === tab.id
                  ? `bg-slate-800 border border-slate-700 shadow-inner`
                  : 'text-slate-200 hover:text-slate-300'
              ]">
              <!-- Active indicator light -->
              <div v-if="activeMenu === tab.id" class="absolute top-0 left-1/2 -translate-x-1/2 w-8 h-0.5 rounded-full"
                :class="{
                  'bg-emerald-500 shadow-[0_0_10px_#10b981]': tab.color === 'emerald',
                  'bg-amber-500 shadow-[0_0_10px_#f59e0b]': tab.color === 'amber',
                  'bg-indigo-500 shadow-[0_0_10px_#6366f1]': tab.color === 'indigo',
                  'bg-rose-500 shadow-[0_0_10px_#f43f5e]': tab.color === 'rose'
                }"></div>

              <div class="flex flex-col- items-center gap-1.5 transition-transform duration-300" :class="activeMenu === tab.id ? 'scale-110' : 'scale-100'">
                <div class="flex items-center gap-1">
                  <span class="text-xs font-black uppercase tracking-widest">{{ tab.label }}</span>
                  <span class="text-xs px-1.5 py-0.5 rounded-full font-black min-w-[1.2rem] text-center" :class="activeMenu === tab.id
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-800/50 text-slate-200'">
                    {{ tab.count }}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <!-- Content List Area -->
          <div class="bg-slate-600 backdrop-blur-md border border-slate-700/50 p-1 rounded-b-2xl overflow-hidden flex-1 flex flex-col">

            <!-- 대피소 탭 -->
            <div v-if="activeMenu === 'menu_shelter'" class="flex-1 flex flex-col gap-3 min-h-0">
              <div v-if="shelters.length === 0" class="flex-1 flex flex-col items-center justify-center text-slate-600 italic ">
                <i class="pi pi-inbox text-3xl mb-2 opacity-20 text-white"></i>
                <span class="text-sm text-white">Empty Shelter List</span>
              </div>
              <div v-else class="flex-1 overflow-y-auto custom-scrollbar space-y-2 p-1">
                <ShelterItem v-for="shelter in shelters" :key="shelter.id" :shelter="shelter" @click="focusOnShelter"
                  @edit="editShelter" @delete="deleteShelter" />
              </div>
            </div>

            <!-- 이벤트 탭 -->
            <div v-if="activeMenu === 'menu_event'" class="flex-1 flex flex-col gap-3 min-h-0">
              <div v-if="eventList.length === 0" class="flex-1 flex flex-col items-center justify-center text-slate-600 italic ">
                <i class="pi pi-bolt text-3xl mb-2 opacity-20  text-white"></i>
                <span class="text-sm text-white">No Active Events</span>
              </div>
              <div v-else class="flex-1 overflow-y-auto custom-scrollbar space-y-2 p-1">
                <EventItem v-for="nEvent in eventList" :key="nEvent.id" :event="nEvent"
                  :is-visible="isEventVisible(nEvent.id)" :scenario-start-time="scenario?.startTime"
                  :scenario-end-time="scenario?.endTime" @click="focusOnCircle" @edit="editCircle"
                  @delete="deleteCircle" @toggle-visibility="toggleEventVisibility" />
              </div>
            </div>

            <!-- 에이전트 탭 -->
            <div v-if="activeMenu === 'menu_agent'" class="flex-1 flex flex-col gap-3 min-h-0">
              <div v-if="agents.length === 0" class="flex-1 flex flex-col items-center justify-center text-slate-600 italic ">
                <i class="pi pi-car text-3xl mb-2 opacity-20 text-white"></i>
                <span class="text-sm text-white">No Agents Configured</span>
              </div>
              <div v-else class="flex-1 overflow-y-auto custom-scrollbar space-y-2 p-1">
                <AgentItem v-for="agent in agents" :key="agent.id" :agent="agent" @click="focusOnAgent"
                  @edit="editAgent" @delete="deleteAgent" />
              </div>
            </div>

            <!-- 에이전트 영역 탭 -->
            <div v-if="activeMenu === 'menu_area'" class="flex-1 flex flex-col gap-3 min-h-0">
              <div v-if="agentStartAreas.length === 0"
                class="flex-1 flex flex-col items-center justify-center text-slate-600 italic">
                <i class="pi pi-map text-3xl mb-2 opacity-20 text-white"></i>
                <span class="text-sm text-white">No Custom Areas Drawn</span>
              </div>
              <div v-else class="flex-1 overflow-y-auto custom-scrollbar space-y-2">
                <AgentStartAreaItem
                  v-for="area in agentStartAreas"
                  :key="area.id"
                  :area="area"
                  @click="focusOnAgentStartArea"
                  @edit="editAgentStartArea"
                  @delete="deleteAgentStartArea"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Top Center: Active Mode Indicator Overlay -->
      <div class="absolute top-2 left-1/2 -translate-x-1/2 z-[100] flex flex-col items-center gap-2 pointer-events-none" v-if="activeExclusiveMode" >
        <button @click="exitActiveMode"
          class="bg-rose-600/90 backdrop-blur-xl px-6 py-3 rounded-2xl border border-rose-400/40 shadow-[0_0_40px_rgba(225,29,72,0.4)] flex items-center gap-4 pointer-events-auto hover:bg-rose-500 hover:scale-105 transition-all duration-300 group/exit animate-mode-border">
          <div class="relative">
            <i class="pi pi-exclamation-triangle text-white text-lg"></i>
            <div class="absolute inset-0 bg-white rounded-full blur-md opacity-50 animate-pulse"></div>
          </div>

          <div class="flex flex-col items-start leading-none gap-2">
            <span class="text-[10px] font-black uppercase tracking-[0.2em] text-rose-100/70 leading-none">Warning: Editing Active</span>
            <span class="text-white text-sm font-black tracking-tight leading-none">현재 수정모드 활성화 상태입니다.</span>
          </div>

          <div class="h-8 w-[1px] bg-white/20 mx-1"></div>

          <div
            class="flex items-center gap-2 px-3 py-1.5 bg-white/10 rounded-xl group-hover/exit:bg-white/20 transition-colors">
            <span class="text-white text-xs font-black">수정모드 종료</span>
            <i class="pi pi-times-circle text-white group-hover/exit:rotate-90 transition-transform"></i>
          </div>
        </button>

        <div
          class="px-4 py-1 rounded-full bg-slate-900/80 border border-slate-800 text-rose-400 text-[9px] font-black uppercase tracking-[0.4em] shadow-xl">
          Mode: {{ activeExclusiveMode.replace('_', ' ') }}
        </div>
      </div>

      <!-- Left Middle: Zoom Controls Overlay -->
      <div class="absolute left-1/2 bottom-1 -translate-y-1/2 flex flex-col- gap-1 z-40 px-1">
        <button v-for="level in zoomLevels" :key="level.value"
          class="w-8 h-8 flex items-center justify-center rounded bg-slate-900/80 text-slate-300 hover:text-indigo-400"
          v-tooltip.top="{ value: level.value + ' 줌으로 설정', escape: false, class: 'w-60! text-xs' }"
          :title="level.title" @click="setZoom(level.value)">
          <span class="text-sm font-bold">{{ level.value }}</span>
        </button>
        <button
          @click="moveToCenter" class="group w-8 h-8 flex items-center justify-center rounded bg-slate-900/80 text-slate-300 hover:text-indigo-400" title="기본위치로 이동"
          v-tooltip.top="{ value: '설정된 초기 위치로 이동', escape: false, class: 'w-60! text-xs' }"
        >
          <i class="pi pi-circle text-white group-hover:scale-150 transition-all"></i>
        </button>
      </div>

      <!-- Bottom Right: Layer Visibility Controls Overlay -->
      <div class="absolute right-16 bottom-4 flex" v-if="true">
        <div class="flex bg-slate-900 p-1 rounded-2xl border border-slate-700/50 gap-0.5 ">
          <button @click="isLayerPanelVisible = !isLayerPanelVisible"
            class="w-7 h-7 flex items-center justify-center rounded-lg transition-all duration-300"
            :class="isLayerPanelVisible ? 'text-violet-400 bg-violet-500/10 shadow-[0_0_10px_rgba(139,92,246,0.2)]' : 'text-slate-600 hover:text-slate-400'"
            title="레이어 순서"
            v-tooltip.top="{ value: '레이어 목록 및 순서 조정', escape: false, class: 'w-60! text-xs' }">
            <i class="pi pi-list text-xs"></i>
          </button>
          <button @click="visibleEdges2 = !visibleEdges2"
            class="w-7 h-7 flex items-center justify-center rounded-lg transition-all duration-300"
            :class="visibleEdges2 ? 'text-indigo-400 bg-indigo-500/10 shadow-[0_0_10px_rgba(99,102,241,0.2)]' : 'text-slate-600 hover:text-slate-400'"
            title="도로망"
            v-tooltip.top="{ value: '도로망 표시/숨김', escape: false, class: 'w-60! text-xs' }">
            <i class="pi pi-share-alt text-xs"></i>
          </button>
          <button @click="visibleShelters = !visibleShelters"
            class="w-7 h-7 flex items-center justify-center rounded-lg transition-all duration-300"
            :class="visibleShelters ? 'text-emerald-400 bg-emerald-500/10 shadow-[0_0_10px_rgba(16,185,129,0.2)]' : 'text-slate-600 hover:text-slate-400'"
            title="대피소"
            v-tooltip.top="{ value: '대피소 표시/숨김', escape: false, class: 'w-60! text-xs' }">
            <i class="pi pi-building text-xs"></i>
          </button>
          <!--
          <button @click="visibleEvents = !visibleEvents"
            class="w-7 h-7 flex items-center justify-center rounded-lg transition-all duration-300"
            :class="visibleEvents ? 'text-amber-400 bg-amber-500/10 shadow-[0_0_10px_rgba(245,158,11,0.2)]' : 'text-slate-600 hover:text-slate-400'"
            title="영역"
            v-tooltip.top="{ value: '예외사건 표시/숨김', escape: false, class: 'w-60! text-xs' }">
            <i class="pi pi-exclamation-triangle text-xs"></i>
          </button> -->

          <button @click="visibleAgents = !visibleAgents; visibleAgentStartAreas = visibleAgents"
            class="w-7 h-7 flex items-center justify-center rounded-lg transition-all duration-300"
            :class="visibleAgents ? 'text-rose-400 bg-rose-500/10 shadow-[0_0_10px_rgba(244,63,94,0.2)]' : 'text-slate-600 hover:text-slate-400'"
            title="에이전트"
            v-tooltip.top="{ value: '에이전트 표시/숨김', escape: false, class: 'w-60! text-xs' }">
            <i class="pi pi-car text-xs"></i>
          </button>
          <!-- <button @click="visibleAgentStartAreas = !visibleAgentStartAreas"
            class="w-7 h-7 flex items-center justify-center rounded-lg transition-all duration-300"
            :class="visibleAgentStartAreas ? 'text-pink-400 bg-pink-500/10 shadow-[0_0_10px_rgba(99,102,241,0.2)]' : 'text-slate-600 hover:text-slate-400'"
            title="에이전트 출발"
            v-tooltip.top="{ value: '에이전트 출발 영역 표시/숨김', escape: false, class: 'w-60! text-xs' }">
            <i class="pi pi-map-marker text-xs"></i>
          </button> -->
          <button @click="visibleDong = !visibleDong"
            class="w-7 h-7 flex items-center justify-center rounded-lg transition-all duration-300"
            :class="visibleDong ? 'text-cyan-400 bg-cyan-500/10 shadow-[0_0_10px_rgba(99,102,241,0.2)]' : 'text-slate-600 hover:text-slate-400'"
            title="행정동"
            v-tooltip.top="{ value: '행정동 표시/숨김', escape: false, class: 'w-60! text-xs' }">
            <i class="pi pi-th-large text-xs"></i>
          </button>
        </div>
      </div>

      <div v-if="isLayerPanelVisible" class="absolute right-32 bottom-16 z-40 w-40 overflow-hidden rounded-xl border border-slate-700/70 bg-slate-900/95 shadow-2xl backdrop-blur-xl">
        <div class="flex items-center justify-between border-b border-slate-700/70 px-3 py-2">
          <div>
            <p class="text-xs font-bold text-white">레이어 순서</p>
            <p class="text-[10px] text-slate-400">위쪽 레이어가 가장 앞에 표시됩니다.</p>
          </div>
          <button @click="isLayerPanelVisible = false" class="rounded p-1 text-slate-400 hover:bg-slate-800 hover:text-white" title="레이어 패널 닫기">
            <i class="pi pi-times text-xs"></i>
          </button>
        </div>
        <div class="max-h-64 overflow-y-auto p-1.5">
          <div v-if="mapLayers.length === 0" class="px-2 py-4 text-center text-xs text-slate-500">표시할 레이어가 없습니다.</div>
          <div v-for="layer in mapLayers" :key="layer.id"
            draggable="true"
            class="flex cursor-grab items-center gap-2 rounded-lg px-2 py-2 text-xs text-slate-200 transition-colors hover:bg-slate-800 active:cursor-grabbing"
            :class="draggedLayerId === layer.id ? 'bg-violet-500/20' : ''"
            @dragstart="handleLayerDragStart(layer.id, $event)"
            @dragover.prevent
            @drop="handleLayerDrop(layer.id)"
            @dragend="draggedLayerId = null">
            <i class="pi pi-bars text-slate-500"></i>
            <span class="min-w-0 truncate">{{ layer.name }}</span>
          </div>
        </div>
      </div>
    </div>
    <!-- 지도 끝 -->

    <!-- Multi-Tabs (Signal & Edge) -->
    <div v-if="selectedSignalNode || selectedEdge" class="fixed top-32 right-6 bg-slate-900 shadow-[0_30px_60px_-12px_rgba(0,0,0,0.5)] w-[400px] z-[60] h-[calc(100vh-160px)] flex flex-col rounded-xl overflow-hidden border border-slate-800/80">
      <!-- Tab Headers -->
      <div class="backdrop-blur-xl p-1.5 border-b border-slate-700/50 shadow-[0_4px_20px_rgba(0,0,0,0.3)] relative">
        <div class="flex items-center justify-end gap-1.5">
          <button v-if="selectedSignalNode" @click="signalStore.setActiveTab('signal')"
            class="flex-1 flex justify-between items-center py-2.5 rounded-xl transition-all duration-500 relative group overflow-hidden px-2"
            :class="activeTab === 'signal' ? 'bg-slate-900 border border-slate-800 shadow-inner' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'"
          >
            <div>
              <!-- Active indicator light -->
              <div v-if="activeTab === 'signal'"
                class="absolute top-0 left-1/2 -translate-x-1/2 w-8 h-0.5 rounded-full bg-amber-500 shadow-[0_0_10px_#f59e0b]">
              </div>

              <span
                class="text-sm font-black uppercase tracking-wider flex items-center gap-2 transition-transform duration-300"
                :class="activeTab === 'signal' ? 'scale-110 text-amber-500' : 'scale-100'">

                교차로
              </span>
            </div>
            <button @click.stop="closeSignalEditor"  v-if="activeTab === 'signal'" class="bg-indigo-600/50 rounded h-4 w-4 items-center flex justify-center text-[10px]">
              <i class="pi pi-times text-xs font-bold"></i>
            </button>
          </button>
          <button v-if="selectedEdge" @click="signalStore.setActiveTab('edge')"
            class="flex-1 flex justify-between items-center py-2.5 rounded-xl transition-all duration-500 relative group overflow-hidden px-2"
            :class="activeTab === 'edge' ? 'bg-slate-900 border border-slate-800 shadow-inner' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'"
            >
            <div>
              <!-- Active indicator light -->
              <div v-if="activeTab === 'edge'" class="absolute top-0 left-1/2 -translate-x-1/2 w-8 h-0.5 rounded-full bg-indigo-500 shadow-[0_0_10px_#6366f1]"> </div>
              <span
                class="text-sm font-black uppercase tracking-wider flex items-center gap-2 transition-transform duration-300"
                :class="activeTab === 'edge' ? 'scale-110 text-indigo-400' : 'scale-100'"
              >
                링크
              </span>
            </div>
            <button @click.stop="closeEdgeEditor" v-if="activeTab === 'edge'">
              <i class="pi pi-times text-xs font-bold"></i>
            </button>
          </button>
        </div>
      </div>

      <!-- Tab Content Area -->
      <div class="flex-1 overflow-y-auto custom-scrollbar bg-slate-950/10">
        <transition name="fade">
          <div v-if="activeTab === 'signal' && selectedSignalNode" key="signal" class="h-full">
            <SignalEditor
              :node="selectedSignalNode"
              :connections="currentConnections"
              :delete-all-connections="deleteAllConnections"
              :generate-auto-signals="generateAutoSignals"
              :auto-generate-connections="autoGenerateConnections"
              @save="handleSignalSave"
              @delete="handleSignalDeleteWrapper"
              @close="closeSignalEditor"
            />
          </div>
          <div v-else-if="activeTab === 'edge' && selectedEdge" key="edge" class="h-full">
            <EdgeEditor
              :edge="selectedEdge"
              @lane-change="handleEdgeLaneChange"
              @save="handleEdgeSave"
              @init-edge="initEdge"
              @close="closeEdgeEditor"
            />
          </div>
        </transition>
      </div>
    </div>

    <!-- 대피소 정보 입력 모달 -->
    <ShelterModal :is-visible="showShelterModal" :is-edit="isShelterEdit" :shelter="newShelter" @close="closeShelterModal" @save="saveShelter" />

    <!-- 이벤트 정보 입력 모달 -->
    <EventModal :is-visible="showEventModal" :is-edit="isEventEdit" :event="newEvent" :scenario-start-time="scenario?.startTime" :scenario-end-time="scenario?.endTime" @close="closeEventModal" @save="saveCircle" />

    <!-- 에이전트 정보 입력 모달 -->
    <AgentModal :is-visible="showAgentModal" :is-edit="isAgentEdit" :agent="newAgent" :scenario-start-time="scenario?.startTime" :scenario-end-time="scenario?.endTime" @close="closeAgentModal" @save="saveAgent" />

    <!-- 시나리오 수정 모달 -->
    <ScenarioUpdateModal v-model:visible="visibleScenarioUpdateModal" :group="scenario" @updated="refreshScenario" />

    <!-- 나가기 확인 모달 -->
    <!-- <ConfirmModal :is-visible="showExitConfirm" title="나가기 확인" message="정말로 나가시겠습니까?" @cancel="showExitConfirm = false" @confirm="router.back()" /> -->

      <!-- Inline YES/NO buttons for exit confirmation -->


    <!-- 로딩 화면 -->
    <LoadingScreen :is-loading="isLoading" :loading-message="loadingMessage" />

    <!-- <div>
      <Teleport to="body">
        <div v-if="mouseLoading?.active" class="fixed z-[10000] pointer-events-none flex items-center justify-center"
          :style="{ left: mouseLoading.x + 'px', top: mouseLoading.y + 'px', transform: 'translate(2px, 2px)' }">
          <div
            class="flex items-center gap-2 px-3 py-1.5 bg-slate-900/90 backdrop-blur-md border border-slate-800/80 rounded-full shadow-2xl">
            <div class="relative w-3 h-3">
              <div class="absolute inset-0 rounded-full border-2 border-slate-800"></div>
              <div class="absolute inset-0 rounded-full border-2 border-indigo-500 border-t-transparent animate-spin">
              </div>
            </div>
            <span class="text-[10px] font-black uppercase tracking-widest text-indigo-400 animate-pulse">
              {{ mouseLoading.message }}
            </span>
          </div>
        </div>
      </Teleport>
    </div> -->
  </div>
</template>

<script setup lang="ts">

import * as maptalks from 'maptalks'
import { storeToRefs } from "pinia";
import { useToast } from "primevue/usetoast";
import { FontAwesomeIcon } from "@fortawesome/vue-fontawesome";

import { useLoading } from '~/composables/useLoading';
import { useShelter } from '~/composables/useShelter';
import { useNode } from '~/composables/useNode';

import SignalEditor from "~/components/SignalEditor.vue";
import EdgeEditor from "~/components/EdgeEditor.vue";
import ShelterItem from "~/components/ShelterItem.vue";
import EventItem from "~/components/EventItem.vue";
import AgentItem from "~/components/AgentItem.vue";
import AgentStartAreaItem from "~/components/AgentStartAreaItem.vue";
import ShelterModal from "~/components/ShelterModal.vue";
import EventModal from "~/components/EventModal.vue";
import AgentModal from "~/components/AgentModal.vue";
import ScenarioUpdateModal from "~/components/ScenarioUpdateModal.vue";
import ConfirmModal from "~/components/ConfirmModal.vue";
import LoadingScreen from "~/components/LoadingScreen.vue";
import ScenarioTimeline from "~/components/ScenarioTimeline.vue";

import { useSignalStore } from "~/store/signal";
import { useContextStore } from "~/store/context";

import { useProjectSettings } from "~/composables/useProjectSettings";
import { useLayerVisibility } from "~/composables/useLayerVisibility";
import { useScenarioExport } from "~/composables/useScenarioExport";
import { usePersistence } from "~/composables/usePersistence";
import { useValidationUI } from "~/composables/useValidationUI";
import { useOneway } from "~/composables/useOneway";
import { useUturn } from "~/composables/useUturn";

const props = defineProps({
  mapId: String,
  scenarioId: String,
  type: String,
  regions: Array<any>,
});

const contextStore = useContextStore()
const { scenario } = storeToRefs(contextStore)

const signalStore = useSignalStore();
const { selectedSignalNode, selectedEdge, activeTab, currentConnections } = storeToRefs(signalStore);



const { isLoading, loadingMessage } = useLoading();
const toast = useToast();

const scenarioEventTypeLabels: Record<string, string> = {
  nuclear: '원전사고',
  flooding: '침수피해',
  traffic: '도로교통',
}

function scenarioEventTypeLabel(type: string | undefined) {
  return type ? scenarioEventTypeLabels[type] || type : ''
}

const zoomLevels = [
  { value: 11, title: '확대', icon: 'pi-search' },
  { value: 12, title: '확대', icon: 'pi-search' },
  { value: 13, title: '확대', icon: 'pi-search' },
  { value: 14, title: '확대', icon: 'pi-search' },
  { value: 15, title: '확대', icon: 'pi-search' },
  { value: 16, title: '확대', icon: 'pi-search' },
  { value: 17, title: '확대', icon: 'pi-search' },
];

const agentAddModes = ref([
  { name: '원', code: 'circle' },
  { name: '다각형', code: 'polygon' },
  // { name: '타원', code: 'ellipse' },
  // { name: '링크', code: 'link' },
  // { name: '행정동', code: 'dong' },
]);

const linkSearchRange = ref([
  { name: "10m", code: 10 },
  { name: "30m", code: 30 },
  { name: "50m", code: 50 },
  { name: "100m", code: 100 },
]);

const agentAddMode = ref(
  { name: '원', code: 'circle' }
);

const { $log } = useNuxtApp()
const config = useRuntimeConfig();
const SCENARIO_BASE_URL = config.public.SCENARIO_BASE_URL;

const router = useRouter();
const route = useRoute();

const exitPopover = ref();
const visibleScenarioUpdateModal = ref(false);

const isMultitabPanelVisible = ref(false);
const isScenarioTimelineVisible = ref(false);
const currentEvent = ref<any>(null)
const currentEventId = ref(null)
const activeMenu = ref("menu_event");

const edgeLayerRef = ref<any>(null);

type MapLayerItem = {
  id: string;
  name: string;
  layer: maptalks.Layer;
};

const isLayerPanelVisible = ref(false);
const mapLayers = ref<MapLayerItem[]>([]);
const draggedLayerId = ref<string | null>(null);

const scenarioId = ref<string | undefined>(props.scenarioId)

let map: maptalks.Map | null | undefined = null;
let stopIncomingEdgesWatch: (() => void) | null = null;
let isMapClickHandlerRegistered = false;
let layerChangeMap: maptalks.Map | null = null;

const mapContainer = ref<HTMLElement | null>(null);

const { getMap, initMap, destroyMap } = useMap();

function refreshMapLayers() {
  mapLayers.value = map
    ? map.getLayers().slice().reverse().map((layer) => ({
        id: layer.getId(),
        name: layer.getId(),
        layer,
      }))
    : [];
}

function handleLayerDragStart(layerId: string, event: DragEvent) {
  draggedLayerId.value = layerId;
  event.dataTransfer?.setData('text/plain', layerId);
  if (event.dataTransfer) event.dataTransfer.effectAllowed = 'move';
}

function handleLayerDrop(targetLayerId: string) {
  const sourceLayerId = draggedLayerId.value;
  if (!sourceLayerId || sourceLayerId === targetLayerId || !map) return;

  const sourceIndex = mapLayers.value.findIndex((layer) => layer.id === sourceLayerId);
  const targetIndex = mapLayers.value.findIndex((layer) => layer.id === targetLayerId);
  if (sourceIndex < 0 || targetIndex < 0) return;

  const [movedLayer] = mapLayers.value.splice(sourceIndex, 1);
  mapLayers.value.splice(targetIndex, 0, movedLayer);
  map.sortLayers(mapLayers.value.slice().reverse().map((item) => item.layer));
  draggedLayerId.value = null;
}

function registerLayerChangeHandler(mapInstance: maptalks.Map) {
  cleanupLayerChangeHandler();
  layerChangeMap = mapInstance;
  mapInstance.on('addlayer', refreshMapLayers);
  mapInstance.on('removelayer', refreshMapLayers);
}

function cleanupLayerChangeHandler() {
  if (!layerChangeMap) return;
  layerChangeMap.off('addlayer', refreshMapLayers);
  layerChangeMap.off('removelayer', refreshMapLayers);
  layerChangeMap = null;
}

const inputKey = ref(0)

const emit = defineEmits(["open-region-selection"])

const {
  isReady,
  regions,
  loadScenarioInfo,
} = useProjectSettings();

const {
  visibleEdges2,
  visibleShelters,
  visibleEvents,
  visibleAgents,
  visibleAgentStartAreas,
  visibleDong
} = useLayerVisibility(() => getMap());

const {
  exportScenario
} = useScenarioExport(scenarioId.value || '');

const {
  isValidationMode,
  isSearching,
  startNodeGeo,
  endNodeGeo,
  validationResult,
  toggleValidationMode,
  setStartNode,
  setEndNode,
  highlightSelectedNodes,
  cleanup: cleanupValidation,
  handleValidationNodeClick,
  executePathValidation
} = useValidationUI(() => getMap(), scenarioId.value + "", isLoading, loadingMessage);

function closeSignalEditor() {
  signalStore.setSelectedSignalNode(null);
  clearSignalSelection();
}

async function handleSignalDeleteWrapper(nodeId: string) {
  const node = signalStore.selectedSignalNode;
  const success = await handleSignalDelete(nodeId, closeSignalEditor);
  if (success && node) {
    await nextTick();
    signalStore.setSelectedSignalNode(node);
  }

  closeSignalEditor()
}

function handleEdgeLaneChange(lanes: number) {
  refreshEdgeLaneDebug(lanes);
}

function closeEdgeEditor() {
  signalStore.setSelectedEdge(null);
  clearEdgeLaneDebug();
}

function closeAllEditors() {
  closeSignalEditor();
  closeEdgeEditor();
}

const {
  handleMapClick: handleShelterMapClick,
  showModal: showShelterModal,
  isEdit: isShelterEdit,
  isAddMode: isShelterAddMode,
  shelters,
  saveShelter,
  newShelter,
  editShelter,
  deleteShelter,
  focusOnShelter,
  selectedSearchLinkRange,
  toggleAddMode: toggleShelterAddMode,
  addNewShelter,
  closeModal: closeShelterModal,
  initializeLayer: initShelterLayer,
  handleSheltersFile
} = useShelter(toast, props.scenarioId || '');

const {
  handleMapClick: handleAgentMapClick,
  handleAreaCircleDrawStart: handleAgentAreaCircleDrawStart,
  handleAreaCircleDrawMove: handleAgentAreaCircleDrawMove,
  handleAreaCircleDrawEnd: handleAgentAreaCircleDrawEnd,
  showModal: showAgentModal,
  isEdit: isAgentEdit,
  isAddMode: isAgentAddMode,
  agents,
  saveAgent,
  newAgent,
  editAgent,
  deleteAgent,
  focusOnAgent,
  toggleAddMode: toggleAgentAddMode,
  closeModal: closeAgentModal,
  // initializeLayer: initAgentLayer,
  startElement,
  endElement,
  isAreaAddMode: isAgentStartAreaAddMode,
  isArrivalAreaAddMode: isAgentArrivalAreaAddMode,
  toggleAreaAddMode,
  toggleArrivalAreaAddMode,
  agentAreaType,
  agentStartAreas,
  deleteAgentStartArea,
  editAgentStartArea,
  focusOnAgentStartArea,
} = useAgent();

function showAgentModal2() {

  const scenario: any = contextStore.scenario;

  newAgent.value.startTime = scenario.startTime
  newAgent.value.endTime = scenario.endTime
  showAgentModal.value = true
}
const toggleAgentAddMode2 = () => {
  visibleAgentStartAreas.value = true
  visibleAgents.value = true
  toggleAgentAddMode()
}

const { init: initDong } = useDong();

// 동 레이어 최초 표시 토글 시 지연 초기화 (기본 숨김, 사용자가 켤 때 로드)
const dongInitialized = ref(false);
// watch(visibleDong, async (isVisible) => {
//   if (isVisible && !dongInitialized.value) {
//     const map = getMap();
//     if (map) {
//       dongInitialized.value = true;
//       $log.info('regions:', regions)
//       if (scenario.value.regioons) {
//         await initDong(map, scenario.value.regions.map((r: any) => r.code));
//         map.getLayer("dong")?.show();
//       }
//     }
//   }
// });

const {
  isAddingLink,
  isRoadControlMode: isRoadControlModeActive,
  selectedEdge: selectedMapEdge,
  selectedEdgePosition,
  initEdgeLayer,
  updateIncomingEdges,
  hideBlockedEdges,
  toggleAddLinkMode,
  getCurrentConnections,
  deleteAllConnections,
  generateAutoSignals,
  autoGenerateConnections,
  updateEdgeProperty,
  removeUpdatedFlag,
  clearSignalSelection,
  clearEdgeLaneDebug,
  refreshEdgeLaneDebug,
  cleanupEdge,
  setEdgeClickCallback,
  clearEdgeClickCallback,
  toggleRoadControlMode,
  loadOneways,
  loadUturns,
  setUturnPreviewLinkIds,
  editSelectedEdge,
  deleteSelectedEdge,
  closeSelectedEdge
} = useEdge(() => Boolean(activeExclusiveMode.value));

const {
  isOnewayMode,
  onewaySelectedLinkIds,
  onewayPairLinks,
  onewaySelectedCount,
  onewayReverseCount,
  toggleOnewayMode,
  exitOnewayMode,
  completeOnewayMode,
  toOnewayLinkIdSet,
  enterOnewayMode,
  resetOnewaySelections,
  applyOnewaySelections,
} = useOneway({
  scenarioId,
  currentEventId,
  edgeLayerRef,
  setEdgeClickCallback,
  clearEdgeClickCallback,
  loadOneways,
});

const {
  isUturnMode,
  selectedUturnLink,
  oppositeUturnLink,
  uturnSelectedCount,
  toggleUturnMode,
  exitUturnMode,
  completeUturnMode,
} = useUturn({
  scenarioId,
  currentEventId,
  edgeLayerRef,
  setEdgeClickCallback,
  clearEdgeClickCallback,
  loadUturns,
  setUturnPreviewLinkIds,
});

const {
  isAddingNode,
  selectedMapNode,
  selectedNodePosition,
  toggleAddNodeMode,
  addNewNode,
  setNodeClickCallback,
  clearNodeClickCallback,
  editSelectedNode,
  deleteSelectedNode,
  closeSelectedNode,
} = useNode();

const {
  showModal: showEventModal,
  isEdit: isEventEdit,
  isAddMode: isEventAreaAddMode,
  eventAreaModes,
  eventAreaType,
  eventList,
  newEvent,
  incomingEdges,
  isEventLayerHide,
  selectedEventArea,
  selectedEventPosition,
  closeEventModal: closeEventModal,
  initializeLayer: initEventLayer,
  handleMapClick: handleEventMapClick,
  handleCircleDrawStart: handleEventCircleDrawStart,
  handleCircleDrawMove: handleEventCircleDrawMove,
  handleCircleDrawEnd: handleEventCircleDrawEnd,
  saveCircle,
  editCircle,
  deleteCircle,
  focusOnCircle,
  toggleEventAreaAddMode,
  resetBlockedEdges,
  toggleEventLayer,
  isEventVisible,
  toggleEventVisibility,
  endEventAreaEditing,
  closeSelectedEventArea,
  runSelectedEventAction,
} = useEvent({ hideBlockedEdges });

const startEventAreaAddMode = () => {
  activeMenu.value = "menu_event";
  isMultitabPanelVisible.value = true;
  const circleMode = eventAreaModes.value.find((mode) => mode.code === "circle");
  if (circleMode) eventAreaType.value = circleMode;
  if (!isEventAreaAddMode.value) toggleEventAreaAddMode();
};

const selectEventAreaType = (code: string) => {
  const selectedMode = eventAreaModes.value.find(
    (mode) => mode.code === code,
  );
  if (!selectedMode) return;

  eventAreaType.value = selectedMode;
};

watch(selectedMapEdge, (edge) => {
  if (edge) {
    closeSelectedNode();
    closeSelectedEventArea();
  }
});

watch(selectedMapNode, (node) => {
  if (node) {
    closeSelectedEdge();
    closeSelectedEventArea();
  }
});

watch(selectedEventArea, (area) => {
  if (area) {
    closeSelectedEdge();
    closeSelectedNode();
  }
});

const {
  handleEdgeSave,
  handleEdgeDelete,
  handleSignalSave,
  handleSignalDelete
} = usePersistence(
  getCurrentConnections,
  {
    updateEdgeProperty,
    removeUpdatedFlag,
  },
  );


function initEdge(edgeId: string) {
  handleEdgeDelete(edgeId, closeEdgeEditor)
}

function setZoom(value: number) {
  getMap()?.setZoom(value);
}

// function gotoCenter() {
//   scenario.value.
//   getMap()?.animateTo(
//               {
//                 center: [x, y],
//                 // zoom: 18,
//               },
//               {
//                 duration: 1000,
//               },
//             );
// }

const zoomShortcutLevels: Record<string, number> = {
  "1": 11,
  "2": 12,
  "3": 13,
  "4": 14,
  "5": 15,
  "6": 16,
  "7": 17,
};



function handleZoomShortcut(event: KeyboardEvent) {
  if (event.ctrlKey || event.altKey || event.metaKey) return;

  const target = event.target;
  if (
    target instanceof HTMLElement &&
    target.closest("input, textarea, select, [contenteditable='true']")
  ) {
    return;
  }

  const zoomLevel = zoomShortcutLevels[event.key];
  if (zoomLevel === undefined) return;

  event.preventDefault();
  setZoom(zoomLevel);
}

function handleActiveModeShortcut(event: KeyboardEvent) {
  if (event.key !== "Escape") return;

  if (endEventAreaEditing()) {
    event.preventDefault();
    return;
  }

  if (!activeExclusiveMode.value) return;

  event.preventDefault();
  exitActiveMode();
}

const { initMapContextMenu } = useMapContextMenu();

function toggleExitPopover(event: Event) {
  exitPopover.value?.toggle(event);
}

function hideExitPopover() {
  exitPopover.value?.hide();
}

function exitScenario() {
  hideExitPopover();
  contextStore.clearEventId();
  router.back();
}

function moveToCenter() {
  const scenario: any = contextStore.scenario;
  const center = scenario?.mapCenter
  if (center) {
    map?.animateTo( { center, zoom: 15 })
  }
}

function onWheel(e: WheelEvent) {
  e.preventDefault();
  const delta = e.deltaY > 0 ? 1 : -1;
  if (delta > 0) {
    map?.zoomOut();
  } else {
    map?.zoomIn();
  }
}

function cleanupIncomingEdgesWatch() {
  stopIncomingEdgesWatch?.();
  stopIncomingEdgesWatch = null;
}

function cleanupMapClickHandler() {
  if (!map || !isMapClickHandlerRegistered) return;
  map.off("click", handleMapClick);
  map.off("mousedown", handleEventCircleDrawStart);
  map.off("mousemove", handleEventCircleDrawMove);
  // @ts-ignore
  map.off("mouseup", handleEventCircleDrawEnd);
  map.off("mousedown", handleAgentAreaCircleDrawStart);
  map.off("mousemove", handleAgentAreaCircleDrawMove);
  // @ts-ignore
  map.off("mouseup", handleAgentAreaCircleDrawEnd);
  isMapClickHandlerRegistered = false;
}

async function init() {
  isLoading.value = true;
  loadingMessage.value = "지도 초기화 중...";
  try {
    cleanupLayerChangeHandler();
    map = await initMap(mapContainer.value);
    registerLayerChangeHandler(map);

    cleanupIncomingEdgesWatch();
    stopIncomingEdgesWatch = watch(incomingEdges, () => {
      updateIncomingEdges(incomingEdges.value);
    });

    cleanupMapClickHandler();
    map.on("click", handleMapClick);
    map.on("mousedown", handleEventCircleDrawStart);
    map.on("mousemove", handleEventCircleDrawMove);
    // @ts-ignore
    map.on("mouseup", handleEventCircleDrawEnd);
    map.on("mousedown", handleAgentAreaCircleDrawStart);
    map.on("mousemove", handleAgentAreaCircleDrawMove);
    // @ts-ignore
    map.on("mouseup", handleAgentAreaCircleDrawEnd);
    isMapClickHandlerRegistered = true;

    initMapContextMenu(map, scenarioId.value + "");
    moveToCenter();

    // 5개 독립 API 호출을 병렬로 실행
    loadingMessage.value = "데이터 로딩 중...";
    // const dongCds = regions.value.map((r: any) => r.code);



    // 순차 처리 (레이어 초기화는 순서 무관)
    loadingMessage.value = "환경 정보 로딩 중...";
    await initShelterLayer();

    // loadingMessage.value = "이벤트 정보 로딩 중...";
    // await initEventLayer();

    loadingMessage.value = "네트워크 정보 로딩중...";
    const { edgeLayer, oneway } = await initEdgeLayer();
    edgeLayerRef.value = edgeLayer;

    // 저장된 일방통행 설정이 있으면 MapView 상태 복원
    if (oneway?.selectedLinks?.length) {
      onewaySelectedLinkIds.value = toOnewayLinkIdSet(oneway.selectedLinks);
      $log.info('일방통행목록:', onewaySelectedLinkIds.value)
      if (oneway.pairs) {
        onewayPairLinks.value = toOnewayLinkIdSet(oneway.pairs);
      }
    }

    if (!scenario.value.regions) {
      openRegionSelection()
      return
    }

    await initDong(map, scenario.value.regions.map((r: any) => r.code));
    refreshMapLayers();

    // loadingMessage.value = "에이전트 정보 로딩 중...";

  } catch (error) {
    $log.error("Initialization failed:", error);
    toast.add({
      severity: "error",
      summary: "Error",
      detail: "데이터 로딩에 실패했습니다.",
      life: 3000,
      group: "br",
    });
  } finally {
    isLoading.value = false;
    // handleMenuClick(activeMenu.value);
  }
}

onMounted(async () => {
  window.addEventListener("keydown", handleZoomShortcut);
  window.addEventListener("keydown", handleActiveModeShortcut);
  if (regions.value.length > 0) {
    isReady.value = true;
    // 동 레이어는 아래 watch(visibleDong)에서 최초 토글 시 지연 초기화
  }
  await init();
  await nextTick();
  requestAnimationFrame(() => {
    isScenarioTimelineVisible.value = true;
  });

  toast.add({
    severity: 'contrast',
    summary: '✅Successfully completed',
    detail: '모든 자원이 정상적으로 로드 되었습니다.',
    life: 3000
  });

});

onUnmounted(() => {
  window.removeEventListener("keydown", handleZoomShortcut);
  window.removeEventListener("keydown", handleActiveModeShortcut);
  cleanupIncomingEdgesWatch();
  cleanupMapClickHandler();
  cleanupLayerChangeHandler();
  cleanupEdge();
  cleanupValidation();
  destroyMap();
  clearEdgeClickCallback();
  document.body.style.cursor = "default";
});

// 활성 모드 계산 (상호 배타적 버튼 표시용)
const activeExclusiveMode = computed(() => {
  if (isShelterAddMode.value) return 'shelter';
  if (isAddingLink.value) return 'road';
  if (isAddingNode.value) return 'node';
  if (isEventAreaAddMode.value) return 'event';
  if (isAgentAddMode.value) return 'agent';
  if (isAgentStartAreaAddMode.value) return 'agent_area';
  if (isAgentArrivalAreaAddMode.value) return 'arrival_area';
  if (isValidationMode.value) return 'validate';
  if (isOnewayMode.value) return 'oneway';
  if (isUturnMode.value) return 'uturn';
  if (isRoadControlModeActive.value) return 'road_control';
  return null;
});

// 활성 모드 해제 통합 함수
const exitActiveMode = () => {
  if (isShelterAddMode.value) toggleShelterAddMode();
  else if (isAddingLink.value) toggleAddLinkMode();
  else if (isAddingNode.value) toggleAddNodeMode();
  else if (isEventAreaAddMode.value) toggleEventAreaAddMode();
  else if (isAgentAddMode.value) toggleAgentAddMode();
  else if (isAgentStartAreaAddMode.value) toggleAreaAddMode();
  else if (isAgentArrivalAreaAddMode.value) toggleArrivalAreaAddMode();
  else if (isValidationMode.value) toggleValidationMode(getMap() || undefined);
  else if (isOnewayMode.value) exitOnewayMode();
  else if (isUturnMode.value) exitUturnMode();
  else if (isRoadControlModeActive.value) toggleRoadControlMode();
  isMultitabPanelVisible.value = false;
};

// 통합 지도 클릭 핸들러
const handleMapClick = (e: any) => {
  try {
    if (isShelterAddMode.value) {
      handleShelterMapClick(e);
    } else if (isAddingNode.value) {
      addNewNode(e.coordinate);
    } else if (isEventAreaAddMode.value) {
      handleEventMapClick(e);
    } else if (isAgentAddMode.value || isAgentStartAreaAddMode.value || isAgentArrivalAreaAddMode.value) {
      handleAgentMapClick(e);
    }
  } catch (err) {
    $log.warn(err)
  }
};

// 연결성 검증 모드 진입/철수 시 노드 클릭 콜백 등록/해제
watch(isValidationMode, (active) => {
  if (active) {
    setNodeClickCallback(handleValidationNodeClick);
  } else {
    clearNodeClickCallback();
  }
});

async function updateRegion(features: any[]) {
  console.log('update regions')
  if (!map) {
    return
  }
  await loadScenarioInfo()
  await initDong(map, scenario.value.regions.map((r: any) => r.code));
  visibleDong.value = true
}

// 이벤트 타입에 따른 버튼 표시 조건
const isRoadManagementMode = computed(() => currentEvent.value?.eventType === 'road_management')
const isRoadControlMode = computed(() => currentEvent.value?.eventType === 'road_control')
const isTrafficDemandMode = computed(() => currentEvent.value?.eventType === 'traffic_demand_management')

// 시나리오 이벤트 선택시 호출됨
async function handleScenarioEventSelected(event: any) {

  currentEvent.value = event
  contextStore.setEventId(event.id)
  currentEventId.value = event.id

  await initEdgeLayer();

  // edgeLayerRef.value = edgeLayer;

  // if (oneway?.selectedLinks?.length) {
  //   onewaySelectedLinkIds.value = new Set(oneway.selectedLinks);
  //   if (oneway.pairs) {
  //     onewayPairLinks.value = toOnewayLinkIdSet(oneway.pairs);
  //   }
  // }

}

async function handleScenarioEventDelete(eventId: string) {
  if (currentEventId.value === eventId) {
    currentEvent.value = null;
    currentEventId.value = null;
    contextStore.clearEventId();
  }
  await initEdgeLayer();
}

function openRegionSelection() {
  emit("open-region-selection")
}

const refreshScenario = async () => {
  try {
    const _scenario = await $fetch(`${SCENARIO_BASE_URL}/${scenarioId.value}`)
    contextStore.setScenario(_scenario)
  } catch (e) {
    $log.error('시나리오 갱신 실패:', e)
  }
}

defineExpose({
  updateRegion,
});
</script>

<style scoped>
.map {
  height: calc(100vh - 105px);
  position: relative;
}
</style>
