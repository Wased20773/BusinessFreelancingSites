/**
 * @jest-environment node
 */
import { consumeToken } from "@/lib/redis/tokenBucket";
import { getContactEmailAddresses, getResend } from "@/lib/email/resend";

jest.mock("@/lib/email/resend", () => ({
  getResend: jest.fn(),
  getContactEmailAddresses: jest.fn(),
}));

import { POST } from "@/app/api/contact/route";

const mockedConsumeToken = jest.mocked(consumeToken);
const mockedGetResend = jest.mocked(getResend);
const mockedGetContactEmailAddresses = jest.mocked(getContactEmailAddresses);
const mockSend = jest.fn();

const VALID_MESSAGE = {
  name: "Maria Lopez",
  email: "maria@example.com",
  topic: "Pricing & plans",
  message: "Does the Free plan include more than one location?",
};

function postContact(body: unknown, headers: Record<string, string> = {}) {
  return POST(
    new Request("http://localhost/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json", ...headers },
      body: typeof body === "string" ? body : JSON.stringify(body),
    }),
  );
}

beforeEach(() => {
  jest.resetAllMocks();

  mockedConsumeToken.mockResolvedValue({
    allowed: true,
    remainingTokens: 2,
    retryAfterMs: 0,
  });
  mockedGetContactEmailAddresses.mockReturnValue({
    to: "owner@example.com",
    from: "Business Platform <contact@example.com>",
  });
  mockSend.mockResolvedValue({ data: { id: "email-123" }, error: null });
  mockedGetResend.mockReturnValue({ emails: { send: mockSend } } as never);
});

describe("POST /api/contact", () => {
  it("emails the message to the owner, with reply-to set to the visitor", async () => {
    const response = await postContact(VALID_MESSAGE);

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ success: true });

    expect(mockSend).toHaveBeenCalledWith({
      from: "Business Platform <contact@example.com>",
      to: "owner@example.com",
      replyTo: "maria@example.com",
      subject: "[Contact] Pricing & plans: Maria Lopez",
      text: [
        "Name: Maria Lopez",
        "Email: maria@example.com",
        "Topic: Pricing & plans",
        "",
        "Does the Free plan include more than one location?",
      ].join("\n"),
    });
  });

  it("trims spaces around the fields before sending", async () => {
    await postContact({
      ...VALID_MESSAGE,
      name: "  Maria Lopez  ",
      email: " maria@example.com ",
    });

    expect(mockSend).toHaveBeenCalledWith(
      expect.objectContaining({
        replyTo: "maria@example.com",
        subject: "[Contact] Pricing & plans: Maria Lopez",
      }),
    );
  });

  it("returns 400 for a body that isn't JSON", async () => {
    const response = await postContact("not json");

    expect(response.status).toBe(400);
    expect(await response.json()).toEqual({ error: "Invalid request" });
    expect(mockSend).not.toHaveBeenCalled();
  });

  it("returns 400 with an error for each invalid field", async () => {
    const response = await postContact({
      name: "",
      email: "not-an-email",
      topic: "Free money",
      message: "hi",
    });

    expect(response.status).toBe(400);
    const body = await response.json();
    expect(Object.keys(body.fields).sort()).toEqual([
      "email",
      "message",
      "name",
      "topic",
    ]);
    expect(mockedConsumeToken).not.toHaveBeenCalled();
    expect(mockSend).not.toHaveBeenCalled();
  });

  it("quietly drops messages that fill in the hidden honeypot field", async () => {
    const response = await postContact({
      ...VALID_MESSAGE,
      website: "https://spam.example",
    });

    // Same answer as a real success, so bots can't tell they were caught.
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ success: true });
    expect(mockSend).not.toHaveBeenCalled();
  });

  it("rate limits each visitor by IP", async () => {
    await postContact(VALID_MESSAGE, {
      "x-forwarded-for": "203.0.113.7, 10.0.0.1",
    });

    expect(mockedConsumeToken).toHaveBeenCalledWith({
      key: "contact:203.0.113.7",
      capacity: 3,
      tokensPerMinute: 0.1,
    });
  });

  it("returns 429 and sends nothing when the visitor is rate limited", async () => {
    mockedConsumeToken.mockResolvedValue({
      allowed: false,
      remainingTokens: 0,
      retryAfterMs: 600_000,
    });

    const response = await postContact(VALID_MESSAGE);

    expect(response.status).toBe(429);
    expect(await response.json()).toEqual(
      expect.objectContaining({ retryAfterMs: 600_000 }),
    );
    expect(mockSend).not.toHaveBeenCalled();
  });

  it("returns 502 when Resend can't send the email", async () => {
    mockSend.mockResolvedValue({
      data: null,
      error: { message: "Domain not verified", statusCode: 403 },
    });

    const response = await postContact(VALID_MESSAGE);

    expect(response.status).toBe(502);
    expect(await response.json()).toEqual({
      error: "Your message couldn't be sent. Please try again later.",
    });
  });

  it("returns a generic 500 when something unexpected fails", async () => {
    mockedGetContactEmailAddresses.mockImplementation(() => {
      throw new Error("CONTACT_EMAIL_TO is missing");
    });

    const response = await postContact(VALID_MESSAGE);

    expect(response.status).toBe(500);
    expect(await response.json()).toEqual({
      error: "Your message couldn't be sent. Please try again later.",
    });
  });
});
