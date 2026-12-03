import type { Logger } from "~/types/logger";

declare module "#app" {
  interface NuxtApp {
    $log: Logger;
  }
}

declare module "vue" {
  interface ComponentCustomProperties {
    $log: Logger;
  }
}
