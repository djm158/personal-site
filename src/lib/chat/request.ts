// Limits on what one request can cost. Tune them here; the tests follow.
export const MAX_MESSAGES = 20; // visitor and assistant messages together
// Counted like a textarea's maxlength (UTF-16 units), so the widget can match it
export const MAX_VISITOR_MESSAGE_LENGTH = 1_000;

export type ChatMessage = { role: "user" | "assistant"; content: string };

export type ChatRequestError =
  | "invalid-request"
  | "too-many-messages"
  | "message-too-long"
  | "last-message-not-user";

export type ChatRequestResult =
  | { ok: true; messages: ChatMessage[] }
  | { ok: false; error: ChatRequestError };

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null;

// Copies only the known fields, so nothing else a caller adds gets through
const parseMessage = (value: unknown): ChatMessage | null => {
  if (!isObject(value)) return null;
  const { role, content } = value;
  if (role !== "user" && role !== "assistant") return null;
  if (typeof content !== "string" || !content.trim()) return null;
  return { role, content };
};

const fail = (error: ChatRequestError): ChatRequestResult => ({
  ok: false,
  error,
});

// Takes the parsed JSON body of a chat request: { messages: [{ role, content }] }
export const parseChatRequest = (body: unknown): ChatRequestResult => {
  if (!isObject(body) || !Array.isArray(body.messages)) {
    return fail("invalid-request");
  }
  // Checked first, so a huge history is turned away without reading it
  if (body.messages.length > MAX_MESSAGES) return fail("too-many-messages");

  const messages: ChatMessage[] = [];
  for (const value of body.messages) {
    const message = parseMessage(value);
    if (!message) return fail("invalid-request");
    if (
      message.role === "user" &&
      message.content.length > MAX_VISITOR_MESSAGE_LENGTH
    ) {
      return fail("message-too-long");
    }
    messages.push(message);
  }

  const last = messages.at(-1);
  if (!last) return fail("invalid-request");
  if (last.role !== "user") return fail("last-message-not-user");
  return { ok: true, messages };
};
