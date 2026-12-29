// 團購主分潤連結追蹤：客人點 ?ref=代碼 進站，代碼存 localStorage 30 天，
// 最後點擊為準；結帳時把代碼一起送出，訂單就記在該團購主名下。
const REF_KEY = "dequan-ref";
const REF_TTL_MS = 30 * 24 * 60 * 60 * 1000;
export const REF_CODE_RE = /^[A-Za-z0-9_-]{2,32}$/;

export function captureRefFromUrl() {
  try {
    const ref = new URLSearchParams(window.location.search).get("ref");
    if (ref && REF_CODE_RE.test(ref)) {
      localStorage.setItem(REF_KEY, JSON.stringify({ code: ref, savedAt: Date.now() }));
      // 點擊紀錄：同一台裝置同一代碼一天只記一次，避免重新整理灌水。
      const clickKey = `dequan-ref-click-${ref}`;
      const today = new Date().toISOString().slice(0, 10);
      if (localStorage.getItem(clickKey) !== today) {
        localStorage.setItem(clickKey, today);
        fetch("/api/ref-click", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ref }),
          keepalive: true,
        }).catch(() => {});
      }
    }
  } catch {}
}

export function getStoredRef(): string {
  try {
    const raw = localStorage.getItem(REF_KEY);
    if (!raw) return "";
    const parsed = JSON.parse(raw);
    if (
      typeof parsed?.code === "string" &&
      REF_CODE_RE.test(parsed.code) &&
      typeof parsed?.savedAt === "number" &&
      Date.now() - parsed.savedAt <= REF_TTL_MS
    ) {
      return parsed.code;
    }
    localStorage.removeItem(REF_KEY);
  } catch {}
  return "";
}
