// utils/logger.ts
import { consola } from "consola";

const LOG_HEADER_WIDTH = 48;

function getCallerLine(): string {
  const stack = new Error().stack?.split("\n") ?? [];

  const callerLine =
    stack.find((line, i) => {
      if (i === 0) return false;

      // 서버/브라우저 모두 logger 관련 라인 제외
      const IGNORE = [
        "logger.ts",
        "logger.js",
        "getCallerLine",
        "createLogger",
        // 브라우저 내부 콜스택 제외
        "at Array.",
        "<anonymous>",
      ];
      return !IGNORE.some((keyword) => line.includes(keyword));
    }) ?? "";

  // 브라우저: "http://localhost:3000/_nuxt/..." 형태 정규화
  const normalized = callerLine
    .replace(/https?:\/\/[^/]+/, "")
    .replace(/\/_nuxt\//, "/");

  const match = normalized.match(
    /[\/\\]((?:[\w\-\[\]]+[\/\\]){1,3}[\w\-\[\]\.]+)\.(ts|js|vue):(\d+)/,
  );
  if (match) {
    const filePath = match[1].replace(/\\/g, "/");
    return `${filePath}:${match[3]}`;
  }

  const fallback = normalized.match(/[\/\\]([\w\-\[\]\.]+)\.(ts|js|vue):(\d+)/);
  return fallback ? `${fallback[1]}:${fallback[3]}` : "unknown";
}

function formatLogHeader(module: string, caller: string): string {
  const header = `${module} | ${caller}`;
  const fixedHeader =
    header.length > LOG_HEADER_WIDTH
      ? `${header.slice(0, LOG_HEADER_WIDTH - 3)}...`
      : header;

  return fixedHeader.padEnd(LOG_HEADER_WIDTH);
}

export function createLogger(module: string) {
  const base = consola.withDefaults({ level: 4 });

  if (import.meta.server) {
    base.options.formatOptions = {
      date: true,
      colors: true,
      compact: false,
    };
  }

  const tag = (caller: string) => formatLogHeader(module, caller);
  const l = () => base.withTag(tag(getCallerLine()));

  return {
    info: (message: string, ...args: unknown[]) =>
      l().info(message, ...(args as [])),
    warn: (message: string, ...args: unknown[]) =>
      l().warn(message, ...(args as [])),
    error: (message: string, ...args: unknown[]) =>
      l().error(message, ...(args as [])),
    debug: (message: string, ...args: unknown[]) =>
      l().debug(message, ...(args as [])),
    success: (message: string, ...args: unknown[]) =>
      l().success(message, ...(args as [])),
  };
}

export const logger = createLogger("API");
