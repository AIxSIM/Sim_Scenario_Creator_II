import { generateAccessControlEvent } from "./merge_accesscontrol";
import { generateOnewayEvent } from "./merge_oneway_xml";
import { generateUturnEvent } from "./merge_uturn_xml";
import type { SaltEventTarget, SaltUturnConnection } from "./types";

export {
  generateAccessControlEvent,
  generateOnewayEvent,
  generateUturnEvent,
};

export type { SaltEventTarget, SaltUturnConnection };
