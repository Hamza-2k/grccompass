import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";

const adminRoutes = [
  "/dashboard/chatbot-upload",
  "/dashboard/add-framework",
  "/dashboard/update-metadata",
  "/dashboard/audit-log",
];

export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });
  const pathname = request.nextUrl.pathname;

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseAnonKey) return response;

  const supabase = createServerClient(supabaseUrl, supabaseAnonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) =>
          request.cookies.set(name, value),
        );
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options),
        );
      },
    },
  });

  const {
    data: { user },
  } = await supabase.auth.getUser(); // refreshes session/JWT if needed

  // Redirects to login if not logged in
  if (!user && pathname.startsWith("/dashboard")) {
    return NextResponse.redirect(new URL("/login", request.url));
  }
  // Redirects to dashboard if logged in
  if (user && (pathname === "/login" || pathname === "/signup")) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  // Check if it is an admin route
  const checkAdminRoute = adminRoutes.some((path) => pathname.startsWith(path));

  // If admin path check if they're admin, if not redirect to dashboard.
  if (checkAdminRoute) {
    const { data: isAdmin, error } = await supabase.rpc("is_admin");

    // If error in retrieving role or is not admin redirect back to dashboard
    if (error || !isAdmin) {
      return NextResponse.redirect(new URL("/dashboard", request.url));
    }
  }

  return response;
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/login",
    "/signup",
    "/dashboard/chatbot-upload/:path*",
    "/dashboard/add-framework/:path*",
    "/dashboard/update-metadata/:path*",
    "/dashboard/audit-log/:path*",
  ],
};
