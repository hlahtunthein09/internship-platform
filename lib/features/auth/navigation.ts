import { validateAuthDestination } from "./confirmation";

// Auth pages cannot be their own post-login destination. Arrays/duplicates fail closed.
export function authDestination(value: unknown): string {
  const destination = validateAuthDestination(value);
  return destination && !destination.startsWith("/auth/") ? destination : "/";
}
export function authHref(path: "/auth/login" | "/auth/sign-up" | "/auth/sign-up-success", destination: unknown) {
  return `${path}?${new URLSearchParams({ next: authDestination(destination) })}`;
}
