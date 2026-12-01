import newrelic from "newrelic";

export function reportServerError(
  error: unknown,
  attributes: Record<string, string | number | boolean>
) {
  const err =
    error instanceof Error
      ? error
      : new Error(typeof error === "string" ? error : "Unknown server error");

  newrelic.noticeError(err, attributes);
}