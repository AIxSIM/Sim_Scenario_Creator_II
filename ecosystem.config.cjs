// ecosystem.config.cjs
module.exports = {
  apps: [
    {
      name: "scenario-editor-beta",
      script: ".output/server/index.mjs",
      node_args: "--env-file=.env",
      // 또는 env: { NITRO_PORT: 3000, ... }
    },
  ],
};
