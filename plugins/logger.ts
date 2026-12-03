export default defineNuxtPlugin(() => {
  const isProd = process.env.NODE_ENV === "production";

  // 아무것도 하지 않는 빈 함수 (운영 환경용)
  const noop = () => {};

  const logger = {
    // 중요: .bind(console)를 해주어야 원래 호출 위치가 콘솔에 찍힙니다.
    info: isProd ? noop : console.log.bind(console, "[INFO]"),
    warn: console.warn.bind(console, "[WARN]"),
    error: console.error.bind(console, "[ERROR]"),
  };

  return {
    provide: {
      log: logger,
    },
  };
});
