// 지도 엣지의 시각 상태와 심볼 적용을 담당하는 composable
import type { Ref } from "vue";

type UseEdgeVisualStateOptions = {
  edgeLayer: Ref<any>;
};

const edgeLineWidth = {
  stops: [
    [5, 1],
    [10, 2],
    [15, 2],
    [18, 8],
  ],
};

const emphasizedEdgeLineWidth = {
  stops: [
    [5, 2],
    [10, 4],
    [15, 6],
    [17, 8],
    [18, 12],
  ],
};

function makeEdgeSymbol(edge: any) {
  const props = edge.getProperties?.() || edge.properties || {};
  let symbol: any = {
    lineWidth: edgeLineWidth,
    lineColor: "gray",
    textName: "",
    textSize: 12,
    textWeight: "bold",
    textFill: "#00008B",
    textHaloFill: "#FFFFE0",
    textHaloRadius: 4,
    textWrapCharacter: "\n",
    textLineSpacing: 6,
    textHorizontalAlignment: "auto",
    lineCap: "round", //butt, round, square
    lineJoin: "round",
    lineDasharray: null,
    // arrowStyle: "classic",
    // arrowPlacement: "vertex-last",
  };

  if (props.IS_UTURN) {
    symbol.lineColor = "#f59e0b";
    symbol.lineWidth = emphasizedEdgeLineWidth;
    symbol.textName = "↩️";
    return symbol;
  }

  if (props.IS_USER_ADDED) {
    symbol.lineColor = "#00BFFF";
    return symbol;
  }

  if (props.IS_ONEWAY) {
    symbol.lineColor = "#22d3ee";
    symbol.lineWidth = emphasizedEdgeLineWidth;
    // symbol.textName = "⬅️";
    return symbol;
  }

  if (props.IS_BLOCKED) {
    symbol.lineColor = "red";
    symbol.lineWidth = emphasizedEdgeLineWidth;
    symbol.textName = "🚫";
    return symbol;
  }

  if (props.IS_VARIABLE_LANES) {
    symbol.lineColor = "#c126f0";
    symbol.lineWidth = emphasizedEdgeLineWidth;
    symbol.textName = ` 🕦가변차로(${props.VARIABLE_LANES})`;
    symbol.textFill = "black";
    symbol.textHaloFill = "#e0cfe6"; // Light amber
    return symbol;
  }

  if (props.IS_UPDATED) {
    symbol.lineColor = "#fbbf24";
    symbol.lineWidth = emphasizedEdgeLineWidth;

    symbol.textName = `✏️(${props.LANES})`;
    symbol.textFill = "#92400e";
    return symbol;
  }

  return symbol;
}

export const useEdgeVisualState = ({
  edgeLayer,
}: UseEdgeVisualStateOptions) => {
  function applyEdgeVisualState(edge: any) {
    edge.updateSymbol(makeEdgeSymbol(edge));
  }

  function markOnewayEdges(linkIds: string[] = []) {
    if (!linkIds.length || !edgeLayer.value) return;

    const onewaySet = new Set(linkIds);
    edgeLayer.value.getGeometries().forEach((geo: any) => {
      const props = geo.getProperties();

      if (props?.LINK_ID && onewaySet.has(props.LINK_ID)) {
        geo.setProperties({
          ...props,
          IS_ONEWAY: true,
        });
        applyEdgeVisualState(geo);
      }
    });
  }

  function markUturnEdges(linkIds: string[] = []) {
    if (!edgeLayer.value) return;

    const uturnSet = new Set(linkIds.map(String));
    edgeLayer.value.getGeometries().forEach((geo: any) => {
      const props = geo.getProperties();
      const isUturn = uturnSet.has(String(props?.LINK_ID));

      if (Boolean(props?.IS_UTURN) === isUturn) return;

      geo.setProperties({
        ...props,
        IS_UTURN: isUturn,
      });
      applyEdgeVisualState(geo);
    });
  }

  function updateBlockedEdges(blockedEdgeIds: string[] = []) {
    const edges = edgeLayer.value?.getGeometries().filter((g: any) => {
      return blockedEdgeIds.includes(g.properties.LINK_ID);
    });

    (edges || []).forEach((g: any) => {
      g.setProperties({
        ...g.properties,
        IS_BLOCKED: true,
        arrowStyle: "classic",
        arrowPlacement: "vertex-last",
      });
      applyEdgeVisualState(g);
    });
  }

  function hideBlockedEdges() {
    edgeLayer.value?.getGeometries().forEach((edge: any) => {
      const props = edge.getProperties();
      if (!props?.IS_BLOCKED) return;

      edge.setProperties({
        ...props,
        IS_BLOCKED: false,
      });
      applyEdgeVisualState(edge);
    });
  }

  function updateEdgeProperty(id: string, payload: any) {
    if (edgeLayer.value) {
      const edge = edgeLayer.value
        .getGeometries()
        .find((g: any) => g.getProperties()?.LINK_ID === id);
      if (edge) {
        const props = edge.getProperties();
        if (props) {
          if (!props._original) {
            props._original = { ...props };
          }
          edge.setProperties({ ...props, ...payload, IS_UPDATED: true });
          applyEdgeVisualState(edge);
        }
      }
    }
  }

  function removeUpdatedEdgeFlag(id: string) {
    if (!edgeLayer.value) return;

    const edge = edgeLayer.value
      .getGeometries()
      .find((g: any) => g.getProperties()?.LINK_ID === id);
    if (edge) {
      const props = edge.getProperties();
      if (props) {
        if (props._original) {
          edge.setProperties({ ...props._original });
        } else {
          delete props.IS_UPDATED;
          edge.setProperties(props);
        }
        applyEdgeVisualState(edge);
      }
    }
  }

  return {
    applyEdgeVisualState,
    markOnewayEdges,
    markUturnEdges,
    updateBlockedEdges,
    hideBlockedEdges,
    updateEdgeProperty,
    removeUpdatedEdgeFlag,
  };
};
