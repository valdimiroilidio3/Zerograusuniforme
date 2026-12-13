// no-op replacement for the "server-only" guard during Node test runs.
// The real guard exists to stop server modules leaking into client bundles;
// Vitest executes server modules directly, so the guard is irrelevant here.
export {};
