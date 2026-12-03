import {
  downloadFile,
  generateEventXml,
  convertDateTimeToSeconds,
} from "~/utils/exportutils";
import { normalizeTime } from "~/utils/commonutils";

const config = useRuntimeConfig();
const API_EVENT_AREA_BASE_URL = config.public.API_EVENT_AREA_BASE_URL;
const API_AGENTS_BASE_URL = config.public.API_AGENTS_BASE_URL;

const API_EXPORT = config.public.API_EXPORT_BASE_URL;
export const useScenarioExport = (scenarioId: string) => {
  const { isLoading, loadingMessage } = useLoading();
  const generateEvenData = async () => {
    try {
      const archive = await $fetch<Blob>(`${API_EXPORT}`, {
        method: "POST",
        responseType: "blob",
        // query: { projectId: scenarioId },
        body: {
          scenarioId,
        },
      });

      downloadFile(archive, `${scenarioId}.zip`, "application/zip");

      // const eventList = events.map((event) => {
      //   const begin = convertDateTimeToSeconds(event.startDateTime);
      //   const end = convertDateTimeToSeconds(event.endDateTime);
      //   const eventId = event.id + "";
      //   const inEdges = event.insideEdges;
      //   const blockedEdges = event.blockedEdges;

      //   return {
      //     id: eventId,
      //     begin,
      //     end,
      //     evacuationEdges: inEdges,
      //     restrictEdges: blockedEdges,
      //   };
      // });

      // downloadFile(generateEventXml(eventList), "event.xml", "application/xml");
    } catch (error) {
      console.error("Failed to generate event data:", error);
    }
  };

  const generateAgentData = async () => {
    try {
      const agents: any[] = await $fetch<any[]>(`${API_AGENTS_BASE_URL}`, {
        method: "GET",
        query: { projectId: scenarioId },
      });

      const tazMap: Record<string, any[]> = Object.create({});
      let odMatrixEventCsv = [
        ["o_taz", "d_taz", "volume", "starttime", "endtime", "duration"],
      ];
      let tazEdgesEventcsv = [["taz", "edges"]];

      agents.forEach((agent) => {
        const otaz: string = agent.origin.agentStartArea.id;
        const dtaz = agent.destination.shelterId;
        const oLinkIds = agent.originLinkIds;
        const dLinkIds = agent.destinationLinkIds;
        const volume = agent.volume;
        const startTime = normalizeTime(agent.startTime);
        const endTime = normalizeTime(agent.endTime);
        const duration = agent.duration;

        odMatrixEventCsv.push([
          otaz,
          dtaz,
          volume,
          startTime,
          endTime,
          duration,
        ]);

        tazMap[otaz] = oLinkIds;
        tazMap[dtaz] = dLinkIds;

        tazEdgesEventcsv.push([otaz, oLinkIds.join(" ")]);
        tazEdgesEventcsv.push([dtaz, dLinkIds.join(" ")]);
      });

      downloadFile(
        odMatrixEventCsv.map((v) => v.join(",")).join("\n"),
        "od_matrix_event.csv",
        "text/csv",
      );
      downloadFile(
        tazEdgesEventcsv.map((v) => v.join(",")).join("\n"),
        "taz_edges_event.csv",
        "text/csv",
      );
    } catch (error) {
      console.error("Failed to generate agent data:", error);
    }
  };

  const exportScenario = async () => {
    isLoading.value = true;
    loadingMessage.value = "시나리오 파일 준비 중...";

    try {
      await generateEvenData();
      // await generateAgentData();
    } finally {
      isLoading.value = false;
      loadingMessage.value = "";
    }
  };

  return {
    exportScenario,
    generateEvenData,
    generateAgentData,
  };
};
