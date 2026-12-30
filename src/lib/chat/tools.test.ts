import { describe, expect, it } from "vitest";
import { draftContactTool, parseContactDraft } from "./tools";

// Not the site's real topics, so a list repeated in the code would fail here
const topics = ["Trains", "Boats & planes"];
const required = { topic: "Trains", message: "Can we talk about trains?" };
const full = { ...required, name: "Ada", email: "ada@example.com" };

const failure = (error: string) => ({ ok: false, error });

describe("draftContactTool", () => {
  it("offers exactly the topics it is given", () => {
    const { properties } = draftContactTool(topics).input_schema;
    expect(properties.topic.enum).toEqual(topics);
  });

  it("requires a topic and a message, and leaves name and email optional", () => {
    const tool = draftContactTool(topics);
    expect(tool.name).toBe("draft_contact");
    expect(Object.keys(tool.input_schema.properties).sort()).toEqual(
      Object.keys(full).sort(),
    );
    expect(tool.input_schema.required).toEqual(["topic", "message"]);
  });
});

describe("parseContactDraft", () => {
  it("accepts a full draft", () => {
    expect(parseContactDraft(full, topics)).toStrictEqual({
      ok: true,
      draft: full,
    });
  });

  it("accepts a draft without a name or email", () => {
    expect(parseContactDraft(required, topics)).toStrictEqual({
      ok: true,
      draft: required,
    });
  });

  it.each([
    ["empty", ""],
    ["blank", "  "],
    ["null", null],
  ])("leaves out a name and email that are %s", (_, value) => {
    expect(
      parseContactDraft({ ...required, name: value, email: value }, topics),
    ).toStrictEqual({ ok: true, draft: required });
  });

  it("trims the text and drops unknown fields", () => {
    const input = {
      topic: "Trains",
      message: "\n Hello\n\nthere ",
      name: " Ada ",
      email: " ada@example.com ",
      "bot-field": "x",
    };
    expect(parseContactDraft(input, topics)).toStrictEqual({
      ok: true,
      draft: { ...full, message: "Hello\n\nthere" },
    });
  });

  it.each(["Cars", "", "trains", "Trains "])(
    "rejects a topic that isn't in the list: %j",
    (topic) => {
      expect(parseContactDraft({ ...full, topic }, topics)).toEqual(
        failure("unknown-topic"),
      );
    },
  );

  it.each(["", " \n\t "])("rejects an empty message: %j", (message) => {
    expect(parseContactDraft({ ...full, message }, topics)).toEqual(
      failure("empty-message"),
    );
  });

  it.each(["ada", "ada@example", "ada @example.com", "@example.com"])(
    "rejects a malformed email: %j",
    (email) => {
      expect(parseContactDraft({ ...full, email }, topics)).toEqual(
        failure("invalid-email"),
      );
    },
  );

  it.each([
    ["undefined", undefined],
    ["null", null],
    ["a string", JSON.stringify(full)],
    ["an array", [full]],
    ["no topic", { message: "Hello" }],
    ["no message", { topic: "Trains" }],
    ["a topic that isn't text", { ...full, topic: ["Trains"] }],
    ["a message that isn't text", { ...full, message: 42 }],
    ["a name that isn't text", { ...full, name: { first: "Ada" } }],
    ["an email that isn't text", { ...full, email: false }],
  ])("rejects input of the wrong shape: %s", (_, input) => {
    expect(parseContactDraft(input, topics)).toEqual(failure("invalid-draft"));
  });
});
