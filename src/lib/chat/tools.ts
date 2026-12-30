import { isEmail } from "../contact/form";

export type ContactDraft = {
  topic: string;
  message: string;
  name?: string;
  email?: string;
};

export type ContactDraftError =
  "invalid-draft" | "unknown-topic" | "empty-message" | "invalid-email";

export type ContactDraftResult =
  { ok: true; draft: ContactDraft } | { ok: false; error: ContactDraftError };

// The model's only tool, in the Anthropic API's format. It writes a draft and sends nothing:
// the visitor edits it and submits it. `topics` are the contact form's, from the site content.
export const draftContactTool = (topics: readonly string[]) => ({
  name: "draft_contact",
  description:
    "Draft a message from the visitor to Dan. Use it when the visitor wants to get in touch with Dan or accepts your offer to pass on a message. This does not send anything: the visitor sees the draft, can edit it, and decides whether to send it, so never say that it has been sent.",
  input_schema: {
    type: "object" as const,
    properties: {
      topic: {
        type: "string",
        enum: [...topics],
        description: "The topic that fits the message best.",
      },
      message: {
        type: "string",
        description:
          "The message to Dan, in the visitor's voice, using only what they have said.",
      },
      name: {
        type: "string",
        description:
          "The visitor's name. Leave it out if they haven't given it.",
      },
      email: {
        type: "string",
        description:
          "The visitor's email address. Leave it out if they haven't given it; never guess it.",
      },
    },
    required: ["topic", "message"],
    additionalProperties: false,
  },
});

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null;

const isOptionalText = (value: unknown): value is string | null | undefined =>
  value === undefined || value === null || typeof value === "string";

const fail = (error: ContactDraftError): ContactDraftResult => ({
  ok: false,
  error,
});

// Checks what the model passed to draft_contact: the schema above guides it, but guarantees nothing
export const parseContactDraft = (
  input: unknown,
  topics: readonly string[],
): ContactDraftResult => {
  if (!isObject(input)) return fail("invalid-draft");
  const { topic } = input;
  if (
    typeof topic !== "string" ||
    typeof input.message !== "string" ||
    !isOptionalText(input.name) ||
    !isOptionalText(input.email)
  ) {
    return fail("invalid-draft");
  }

  const message = input.message.trim();
  const name = input.name?.trim();
  const email = input.email?.trim();

  if (!topics.includes(topic)) return fail("unknown-topic");
  if (!message) return fail("empty-message");
  if (email && !isEmail(email)) return fail("invalid-email");

  // A blank name or email means the visitor hasn't given one
  return {
    ok: true,
    draft: { topic, message, ...(name && { name }), ...(email && { email }) },
  };
};
