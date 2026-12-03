import { ref, computed } from "vue";

import * as maptalks from "maptalks";

const mapGlobal = ref<maptalks.Map>();
const isMapReady = ref(false);

const initMap = async (container: any) => {
  if (mapGlobal.value) return mapGlobal.value;

  try {
    await nextTick(); // DOM 업데이트 대기

    // 컨테이너 크기 확인
    if (
      !container ||
      container.offsetWidth === 0 ||
      container.offsetHeight === 0
    ) {
      console.warn("지도 컨테이너 크기가 0입니다. 잠시 후 다시 시도합니다.");
      await new Promise((resolve) => setTimeout(resolve, 100));
    }

    mapGlobal.value = new maptalks.Map(container, {
      center: [129.16976685, 35.16692241],
      zoom: 15,
      zoomControl: true,
      scrollWheelZoom: false,
      seamlessZoom: true,
      baseLayer: buildBaseLayer(),
    });

    // 지도 로드 완료 이벤트 대기
    mapGlobal.value.on("load", () => {
      console.log("지도 로드 완료");
      isMapReady.value = true;
    });

    // 강제 리사이즈 (브라우저 호환성)
    setTimeout(() => {
      if (mapGlobal.value) {
        mapGlobal.value.getSize();
        mapGlobal.value.checkSize();
      }
    }, 100);

    isMapReady.value = true;
    console.log("☑️ Map is ready");
    return mapGlobal.value;
  } catch (error) {
    console.error("지도 초기화 실패:", error);
    throw error;
  }
};

function buildBaseLayer() {
  return new CustomTileLayer("base", {
    urlTemplate: "https://xdworld.vworld.kr/2d/Base/service/{z}/{x}/{y}.png",
    subdomains: ["a", "b", "c", "d"],
    attribution:
      '&copy; <a href="http://www.osm.org/copyright">OSM</a> contributors, ' +
      '&copy; <a href="https://vworld.com/attributions">VWORLD</a>',
  });
}

export const useMap = () => {
  const getMap = () => mapGlobal.value;

  const destroyMap = () => {
    if (!mapGlobal.value) {
      return;
    }
    mapGlobal.value.remove();
    mapGlobal.value = undefined;
    isMapReady.value = false;
  };

  return {
    map: computed(() => mapGlobal.value),
    isMapReady: computed(() => isMapReady.value),
    initMap,
    getMap,
    destroyMap,
  };
};

class CustomTileLayer extends maptalks.TileLayer {
  override getTileUrl(x: number, y: number, z: number) {
    // 19 이상의 레벨에서는 빈타일을 반환
    // vworld에서는 19 이상의 레벨에서는 빈타일을 제공하지 않음
    if (z > 19) {
      return "https://xdworld.vworld.kr/2d/Base/service/4/12/4.png";
    }

    if (typeof this.options.urlTemplate === "string") {
      return this.options.urlTemplate
        .replace("{x}", x + "")
        .replace("{y}", y + "")
        .replace("{z}", z + "");
    }
    return this.options.urlTemplate(x, y, z);
  }
}
