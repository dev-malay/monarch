import { afterEach, describe, expect, it, vi } from "vitest";

async function loadEnvModule() {
  vi.resetModules();
  return import("./env");
}

describe("OAuth provider configuration", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("requires both Google credentials", async () => {
    vi.stubEnv("GOOGLE_CLIENT_ID", "google-client-id");
    vi.stubEnv("GOOGLE_CLIENT_SECRET", "");
    let envModule = await loadEnvModule();
    expect(envModule.isGoogleOAuthConfigured()).toBe(false);

    vi.stubEnv("GOOGLE_CLIENT_ID", "");
    vi.stubEnv("GOOGLE_CLIENT_SECRET", "google-client-secret");
    envModule = await loadEnvModule();
    expect(envModule.isGoogleOAuthConfigured()).toBe(false);

    vi.stubEnv("GOOGLE_CLIENT_ID", "google-client-id");
    vi.stubEnv("GOOGLE_CLIENT_SECRET", "google-client-secret");
    envModule = await loadEnvModule();
    expect(envModule.isGoogleOAuthConfigured()).toBe(true);
  });

  it("keeps Google and GitHub provider flags independent", async () => {
    vi.stubEnv("GOOGLE_CLIENT_ID", "google-client-id");
    vi.stubEnv("GOOGLE_CLIENT_SECRET", "google-client-secret");
    vi.stubEnv("GITHUB_CLIENT_ID", "");
    vi.stubEnv("GITHUB_CLIENT_SECRET", "");
    let envModule = await loadEnvModule();
    expect(envModule.isGoogleOAuthConfigured()).toBe(true);
    expect(envModule.isGithubOAuthConfigured()).toBe(false);

    vi.stubEnv("GITHUB_CLIENT_ID", "github-client-id");
    vi.stubEnv("GITHUB_CLIENT_SECRET", "github-client-secret");
    envModule = await loadEnvModule();
    expect(envModule.isGoogleOAuthConfigured()).toBe(true);
    expect(envModule.isGithubOAuthConfigured()).toBe(true);
  });
});
