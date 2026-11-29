import mixpanel from "mixpanel-browser";

const MIXPANEL_TOKEN = process.env.NEXT_PUBLIC_MIXPANEL_TOKEN;
let initialized = false;

export function initMixpanel() {
  if (typeof window === "undefined" || initialized) return;
  if (!MIXPANEL_TOKEN) {
    console.warn("NEXT_PUBLIC_MIXPANEL_TOKEN is missing");
    return;
  }

  mixpanel.init(MIXPANEL_TOKEN, {
    autocapture: true,
    track_pageview: true,
    persistence: "localStorage",
  });
  initialized = true;
}

export function trackEvent(
  eventName: string,
  properties?: Record<string, string | number | boolean | null | undefined>
) {
  if (typeof window === "undefined" || !initialized) return;
  mixpanel.track(eventName, properties);
}

export function identifyUser(userId: string) {
  if (typeof window === "undefined" || !initialized || !userId) return;
  mixpanel.identify(userId);
}

export function resetMixpanel() {
  if (typeof window === "undefined" || !initialized) return;
  mixpanel.reset();
}