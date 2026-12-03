import { getRequiredQueryString } from "~/server/utils/request";

export default defineEventHandler(async (event) => {
  const shelterId = getRequiredQueryString(event, "shelterId");
  return event.context.shelterDB.deleteShelter(shelterId);
});
