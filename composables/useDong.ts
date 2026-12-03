import * as maptalks from "maptalks";
import type { Geometry } from "maptalks";

import { calculateAreaWeightedCentroid } from "../utils/maputils";

const defaultSymbol = (labelText: string) => ({
  lineColor: "#34495e",
  lineWidth: 2,
  polygonFill: "#34495e",
  polygonOpacity: 0.1,
});

const hoverSymbol = {
  lineColor: "#34495e",
  lineWidth: 2,
  polygonFill: "orange",
  polygonOpacity: 0.2,
};

async function getDongs(sigunguCds: string[]) {
  return $fetch("/api/dong", {
    method: "GET",
    query: {
      sigunguCds: sigunguCds,
    },
  });
}

export const useDong = () => {
  const { getMap } = useMap();
  const layer = ref<maptalks.VectorLayer | null>(null);
  const labelGeometries: any[] = [];
  const visible = ref(false);
  const { $log } = useNuxtApp();
  const hide = () => getMap()?.getLayer("dong")?.hide();
  const show = () => getMap()?.getLayer("dong")?.show();

  watch(visible, (newValue) => {
    newValue ? show() : hide();
  });

  async function init(map: maptalks.Map, sigunguCds: any[]) {
    if (!layer.value) {
      layer.value = new maptalks.VectorLayer("dong", []).addTo(map);
    }

    layer.value.hide();
    layer.value.clear();
    let geojson: any;
    try {
      geojson = await getDongs(sigunguCds);
    } catch (err) {
      console.log(err as Error);
    }

    if (!geojson) {
      console.log("Fail to load dong geojson");
      return;
    }

    const geometries = maptalks.GeoJSON.toGeometry(geojson.features);
    geometries.forEach((dong: Geometry, index: number) => {
      const properties = geojson.features[index].properties;
      const id = properties.id;
      const labelText = properties["DONG_NM"] || "None";

      dong.setId(id);
      dong.properties.type = "dong";
      dong.setSymbol(defaultSymbol(labelText));

      dong.on("mouseenter", () => {
        dong.setSymbol(hoverSymbol);
      });

      dong.on("mouseout", () => {
        dong.setSymbol(defaultSymbol(labelText));
      });

      dong.on("click", () => {
        console.log(properties);
      });

      // const center = geom.getCenter(); // Gets the centroid of the geometry (works for polygons, points, etc.)
      const geoCenter = calculateAreaWeightedCentroid(dong);

      if (geoCenter) {
        // console.log(geom.properties.DONG_NM, "center loc:", geoCenter);

        const label = new maptalks.Label(labelText, geoCenter, {
          textSymbol: {
            textFaceName: "sans-serif",
            textFill: "#fff",
            textSize: 12,
          },
          boxStyle: {
            padding: [5, 5], // Padding around the text
            verticalAlignment: "middle",
            horizontalAlignment: "middle",

            symbol: {
              markerFill: "#34495e",
              markerType: "square",
              opacity: 0.8,
            },
          },
          draggable: false, // Prevent dragging the label
        });

        labelGeometries.push(label);
      }
    });
    layer.value?.addGeometry([...geometries, ...labelGeometries]);
    layer.value.bringToBack();

    $log.info("☑️ Dong layer is ready.");
  }

  return {
    visible,
    init,
  };
};
