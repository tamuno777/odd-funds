export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    console.log("[NR] Loading New Relic agent for ODDfund...");
    await import("newrelic");
  }
}