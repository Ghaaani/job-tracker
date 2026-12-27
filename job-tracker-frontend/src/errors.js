/**
 * Turns a failed request into one sentence for the page and, for rejected input,
 * one message per field.
 */
export function describeError(error, fallback = "Something went wrong. Try again in a moment.") {
  const response = error?.response;

  if (!response) {
    return { message: "The server can't be reached. Check your connection and try again.", fields: {} };
  }

  if (response.status === 422 && response.data?.errors) {
    const fields = Object.fromEntries(
      Object.entries(response.data.errors).map(([name, messages]) => [name, [messages].flat()[0]]),
    );
    return { message: "Check the highlighted fields.", fields };
  }

  if (response.status === 429) {
    const seconds = Number(response.headers?.["retry-after"]);
    const wait = seconds > 0 ? `in ${seconds} seconds` : "in a minute";
    return { message: `Too many attempts. Try again ${wait}.`, fields: {} };
  }

  return { message: fallback, fields: {} };
}
