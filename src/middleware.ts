import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { getSupabaseAuthCookieOptions } from "@/utils/supabase/authCookies";
import { type NextRequest, NextResponse } from "next/server";

export async function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  if (pathname === "/start" || pathname.startsWith("/start/")) {
    const url = request.nextUrl.clone();
    url.pathname = pathname.replace(/^\/start/, "/new");
    return NextResponse.redirect(url);
  }

  const response = NextResponse.next();
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookieOptions: getSupabaseAuthCookieOptions(process.env.NEXT_PUBLIC_SUPABASE_URL!),
      cookies: {
        getAll() {
          return request.cookies.getAll().map((cookie) => ({
            name: cookie.name,
            value: cookie.value,
          }));
        },
        setAll(cookies: { name: string; value: string; options: CookieOptions }[]) {
          cookies.forEach(({ name, value, options }) => {
            response.cookies.set({
              name,
              value,
              ...options,
            });
          });
        },
      },
    }
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();

    const publicPrefixes = [
      "/login",            // also covers /login-with-email
      "/sign-up",
      "/forgot-password",
      "/unauthorized",
      "/account-deleted",
      "/auth",             // OAuth callback
      "/google",           // Google callback
      "/api",
      "/new/reset-password",
    ];

    if (publicPrefixes.some((p) => pathname.startsWith(p))) {
      return response;
    }

    // Logged-out visitors go straight to login
    if (!user) {
      // Don't redirect server actions; they need a real action response
      if (request.headers.get("next-action")) {
        return response;
      }

      const url = request.nextUrl.clone();
      url.pathname = "/login";
      url.search = "";
      url.searchParams.set("redirect_to", "/top-100/all-time");
      return NextResponse.redirect(url);
    }

    const url = request.nextUrl.clone();
    url.pathname = "/login";
    url.search = "";
    url.searchParams.set("next", "/top-100/all-time");
    return NextResponse.redirect(url);
  }

  // Handle anonymous users
  if (user.is_anonymous) {
    // Block access to /new for anonymous users
    if (request.nextUrl.pathname === "/new") {
      return NextResponse.redirect(new URL("/login", request.url));
    }
    // Allow access to other routes for anonymous users
    return response;
  }

  return response;
}

// Specify which routes to run the middleware on
export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public folder
     */
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
    "/new",
  ],
};
