import { generateOnewayEvent, generateAccessControlEvent } from "./events";

(async () => {
  const scenarioId = "365c6d0a-3430-457d-ab77-0be8e5524d08";
  const eventId = "3c59bbc7-dc1b-41ca-abe8-7918ba997e8a";

  const events1 = await generateOnewayEvent(scenarioId, eventId);
  console.log(events1);
  const events2 = await generateAccessControlEvent(scenarioId, eventId);
  console.log(events2);

  const events = [...events1, ...events2];
  console.log(events);
})();
