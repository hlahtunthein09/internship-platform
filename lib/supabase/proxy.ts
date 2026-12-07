import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { hasEnvVars } from "../utils";
import { authHref } from "@/lib/features/auth/navigation";

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({
    request,
  });

  // If the env vars are not set, skip proxy check. You can remove this
  // once you setup the project.
  if (!hasEnvVars) {
    return supabaseResponse;
  }

  // With Fluid compute, don't put this client in a global environment
  // variable. Always create a new one on each request.
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value),
          );
          supabaseResponse = NextResponse.next({
            request,
          });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options),
          );
        },
      },
    },
  );

  // Do not run code between createServerClient and
  // supabase.auth.getClaims(). A simple mistake could make it very hard to debug
  // issues with users being randomly logged out.

  // IMPORTANT: If you remove getClaims() and you use server-side rendering
  // with the Supabase client, your users may be randomly logged out.
  const { data } = await supabase.auth.getClaims();
  const user = data?.claims;

  // Public routes accessible without authentication.
  // Guests can browse discovery content; mutations require auth (handled per-route).
  const PUBLIC_PATH_PREFIXES = ["/", "/resources", "/companies", "/opportunities", "/support", "/preparation", "/auth", "/login"];
  const isPublicCompanyRead = ["GET", "HEAD"].includes(request.method) &&
    /^\/api\/companies(?:\/[^/]+)?\/?$/.test(request.nextUrl.pathname);
  // Feature APIs own their verified-session gates and return JSON 401/403 rather
  // than browser redirects. This bypasses only the proxy redirect, never services.
  const isContributionApi = /^\/api\/(?:companies\/[^/]+\/experiences|(?:me|admin)\/experiences(?:\/[^/]+)?)\/?$/.test(request.nextUrl.pathname);
  const isPublicTranslation = request.nextUrl.pathname === "/api/translate";
  const isOpportunityApi = /^\/api\/(?:(?:me|admin)\/)?opportunities(?:\/[^/]+)?\/?$/.test(request.nextUrl.pathname);
  const isSupportApi = /^\/api\/(?:discussions(?:\/[^/]+(?:\/replies)?)?|reports|(?:me|admin)\/reports(?:\/[^/]+)?)\/?$/.test(request.nextUrl.pathname);
  const isSuggestionApi = /^\/api\/(?:(?:me|admin)\/)?company-suggestions(?:\/[^/]+)?\/?$/.test(request.nextUrl.pathname);
  const isPreparationApi = /^\/api\/(?:preparation(?:\/tips(?:\/[^/]+)?)?|me\/preparation-tips(?:\/[^/]+)?)\/?$/.test(request.nextUrl.pathname);
  const isSupportResourceApi = request.nextUrl.pathname === "/api/support-resources";
  const isPublic = isSupportResourceApi || isPreparationApi || isSuggestionApi || isSupportApi || isPublicCompanyRead || isContributionApi || isPublicTranslation || isOpportunityApi || PUBLIC_PATH_PREFIXES.some(
    (prefix) =>
      request.nextUrl.pathname === prefix ||
      request.nextUrl.pathname.startsWith(prefix + "/"),
  );

  // Redirect unauthenticated users away from protected routes only.
  if (!user && !isPublic) {
    const url = request.nextUrl.clone();
    const destination = new URL(authHref("/auth/login", request.nextUrl.pathname + request.nextUrl.search), request.url);
    url.pathname = destination.pathname;
    url.search = destination.search;
    return NextResponse.redirect(url);
  }

  // IMPORTANT: You *must* return the supabaseResponse object as it is.
  // If you're creating a new response object with NextResponse.next() make sure to:
  // 1. Pass the request in it, like so:
  //    const myNewResponse = NextResponse.next({ request })
  // 2. Copy over the cookies, like so:
  //    myNewResponse.cookies.setAll(supabaseResponse.cookies.getAll())
  // 3. Change the myNewResponse object to fit your needs, but avoid changing
  //    the cookies!
  // 4. Finally:
  //    return myNewResponse
  // If this is not done, you may be causing the browser and server to go out
  // of sync and terminate the user's session prematurely!

  return supabaseResponse;
}
