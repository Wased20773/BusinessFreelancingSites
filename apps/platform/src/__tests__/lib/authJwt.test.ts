/*
 * The jwt callback in auth.ts. useSession().update({}) runs it with
 * trigger "update", which must re-read the user's details from the database
 * (tour versions, onboarding, name). Without it the session stays stale.
 */
type JwtCallback = (params: {
  token: Record<string, unknown>;
  user?: { id: string };
  trigger?: "signIn" | "signUp" | "update";
  session?: unknown;
}) => Promise<Record<string, unknown>>;

let jwt: JwtCallback;

const findUnique = jest.fn();

jest.mock("next-auth", () => ({
  __esModule: true,
  default: (config: { callbacks: { jwt: JwtCallback } }) => {
    jwt = config.callbacks.jwt;
    return { handlers: {}, signIn: jest.fn(), signOut: jest.fn(), auth: jest.fn() };
  },
}));
jest.mock("next-auth/providers/google", () => ({ __esModule: true, default: jest.fn() }));
jest.mock("@auth/prisma-adapter", () => ({ PrismaAdapter: jest.fn() }));
jest.mock("@/lib/prisma", () => ({
  prisma: { user: { findUnique: (...args: unknown[]) => findUnique(...args) } },
}));

// Loads auth.ts, which hands its config (and the jwt callback) to the mock.
// eslint-disable-next-line @typescript-eslint/no-require-imports
require("@/auth");

// A token from before the user finished both tours and renamed themselves.
function staleToken() {
  return {
    sub: "user-1",
    userId: "user-1",
    name: "Old Name",
    onboardingCompleted: false,
    workspaceTourVersion: 0,
    dashboardTourVersion: 0,
  };
}

describe("auth.ts jwt callback", () => {
  beforeEach(() => {
    findUnique.mockResolvedValue({
      name: "New Name",
      onboardingCompleted: true,
      workspaceTourVersion: 1,
      dashboardTourVersion: 1,
    });
  });

  it("re-reads the tour versions, onboarding and name on update({})", async () => {
    const token = await jwt({ token: staleToken(), trigger: "update", session: {} });

    expect(findUnique).toHaveBeenCalledTimes(1);
    expect(token).toMatchObject({
      name: "New Name",
      onboardingCompleted: true,
      workspaceTourVersion: 1,
      dashboardTourVersion: 1,
    });
  });

  it("does not hit the database on a normal session read", async () => {
    const token = await jwt({ token: staleToken() });

    expect(findUnique).not.toHaveBeenCalled();
    expect(token).toMatchObject({ name: "Old Name", workspaceTourVersion: 0 });
  });
});
