import { mkdir, cp } from "node:fs/promises";
import { getScenarioDir } from "~/server/utils/filepath";
import {
  CreateScenarioInput,
  ScenarioDB,
  ScenarioEventDB,
} from "~/server/services/lowdb";

export default defineEventHandler(async (event) => {
  const body = await readBody(event);
  const query = getQuery(event);

  const isCopyMode = query.isCopyMode as string;
  const existingScenarioId = query.existingScenarioId as string;

  if (isCopyMode) {
    return createScenarioWithExistingScenario(existingScenarioId);
  }

  try {
    const db = ScenarioDB.getInstance();

    const scenario = await db.createScenario(body as CreateScenarioInput);

    if (!scenario) {
      throw createError({
        statusCode: 500,
        statusMessage: "Failed to create scenario",
      });
    }

    const scenarioDirPath = getScenarioDir(scenario.id);
    const r = await mkdir(scenarioDirPath, { recursive: true });
    console.log(r);

    logger.info("new scenario created", {
      scenarioId: scenario.id,
      path: scenarioDirPath,
    });

    return scenario;
  } catch (error) {
    console.log(error);
    throw createError({
      statusCode: 500,
      statusMessage: "Failed to create scenario group",
      data: error instanceof Error ? error.message : String(error),
    });
  }
});

async function createScenarioWithExistingScenario(existingScenarioId: string) {
  const scenarioDB = ScenarioDB.getInstance();
  const scenarioEventDB = ScenarioEventDB.getInstance();

  const existingScenario = await scenarioDB.getById(existingScenarioId);

  if (!existingScenario) {
    throw createError({
      statusCode: 404,
      statusMessage: "Existing scenario not found",
    });
  }

  const newScenario = {
    ...existingScenario,
    name: existingScenario.name + "_copy",
  };

  const createdScenario = await scenarioDB.createScenario(
    newScenario as CreateScenarioInput,
  );

  if (!createdScenario) {
    throw createError({
      statusCode: 500,
      statusMessage: "Failed to create new scenario",
    });
  }

  const existingScenarioDirPath = getScenarioDir(existingScenario.id);
  const createdScenarioDirPath = getScenarioDir(createdScenario.id);
  await mkdir(createdScenarioDirPath, { recursive: true });

  await copyDirectory(existingScenarioDirPath, createdScenarioDirPath);

  const existingEvents =
    await scenarioEventDB.getByScenarioId(existingScenarioId);

  const willbeCreatedEvents = existingEvents.map((event: any) => {
    return {
      ...event,
      scenarioId: createdScenario.id,
    };
  });

  for (const event of willbeCreatedEvents) {
    await scenarioEventDB.createScenarioEvent(event, true);
  }

  logger.info("New scenario created by coping mode");

  return newScenario;
}

async function copyDirectory(sourceDir: string, targetDir: string) {
  try {
    await cp(sourceDir, targetDir, {
      recursive: true, // 디렉토리 재귀 복사
      force: true, // 기존 파일 덮어쓰기
    });
  } catch (err) {
    logger.warn("복사 실패:", err);
  }
}
