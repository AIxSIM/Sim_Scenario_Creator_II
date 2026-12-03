import { promises as fs } from "node:fs";

export default defineEventHandler(async (event) => {
  const { projectId, node, scenarioId, eventId } = await readBody(event);

  if (!projectId || !node || !node.properties?.NODE_ID) {
    throw createError({
      statusCode: 400,
      statusMessage: "Invalid request body",
    });
  }

  const projectBasePath = getBaseDir(scenarioId, eventId);
  const filePaths = getFilePaths(scenarioId, eventId);
  const nodeFilePath = filePaths.nodes;

  try {
    await fs.mkdir(projectBasePath, { recursive: true });

    const nodes: Record<string, any> = await loadNodes(nodeFilePath);

    nodes[node.properties.NODE_ID] = node;

    await saveNodes(nodeFilePath, nodes);

    return { success: true, nodeId: node.properties.NODE_ID };
  } catch (error) {
    console.error("Error saving node:", error);
    throw createError({
      statusCode: 500,
      statusMessage: "Failed to save node",
    });
  }
});

async function loadNodes(nodeFilePath: string) {
  try {
    const nodeData = await fs.readFile(nodeFilePath, "utf-8");
    const nodes: Record<string, any> = JSON.parse(nodeData);
    return nodes;
  } catch (err) {
    return {};
  }
}

async function saveNodes(nodeFilePath: string, nodes: Record<string, any>) {
  await fs.writeFile(nodeFilePath, JSON.stringify(nodes, null, 2));
}
