import * as maptalks from "maptalks";

const config = useRuntimeConfig();
const SCENARIO_EVENT_BASE_URL = config.public.SCENARIO_BASE_URL;

export function useMapContextMenu() {
  function initMapContextMenu(map: maptalks.Map, projectId: string) {
    const options: any = {
      items: [
        {
          item: "여기를 가운데로 지정",
          click(e: any) {
            console.log("update", projectId);
            $fetch(`${SCENARIO_EVENT_BASE_URL}/${projectId}`, {
              method: "PUT",
              body: {
                mapCenter: e.coordinate,
              },
            }).then((r) => {
              console.log(r);
            });
          },
        },
        {
          item: "좌표로 이동",
          click(e: any) {
            const loc = prompt(
              "위도,경도(예: 35.361404812648686, 129.29159278345645)",
            );
            if (!loc) {
              return;
            }

            let coordinates = loc?.split(",") || [0, 0];
            const x = Number(coordinates[1]);
            const y = Number(coordinates[0]);
            map?.animateTo(
              {
                center: [x, y],
                // zoom: 18,
              },
              {
                duration: 1000,
              },
            );
          },
        },
      ],
    };
    map.setMenu(options);
  }

  return {
    initMapContextMenu,
  };
}
