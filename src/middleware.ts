import { withAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";

export default withAuth(
    function middleware(req) {
        const token = req.nextauth.token;
        const path = req.nextUrl.pathname;

        // Redirect to appropriate dashboard based on role
        if (path === "/" && token) {
            const rol = token.rol;
            return NextResponse.redirect(new URL(`/${rol}`, req.url));
        }

        // Protect role-specific routes
        if (path.startsWith("/estudiante") && token?.rol !== "estudiante") {
            return NextResponse.redirect(new URL(`/${token?.rol}`, req.url));
        }
        if (path.startsWith("/monitor") && token?.rol !== "monitor") {
            return NextResponse.redirect(new URL(`/${token?.rol}`, req.url));
        }
        if (path.startsWith("/docente") && token?.rol !== "docente") {
            return NextResponse.redirect(new URL(`/${token?.rol}`, req.url));
        }
        if (path.startsWith("/admin") && token?.rol !== "admin") {
            return NextResponse.redirect(new URL(`/${token?.rol}`, req.url));
        }

        return NextResponse.next();
    },
    {
        callbacks: {
            authorized: ({ token, req }) => {
                const path = req.nextUrl.pathname;

                // Allow access to login page
                if (path === "/login" || path === "/register") {
                    return true;
                }

                // Require authentication for all other pages
                return !!token;
            },
        },
    }
);

export const config = {
    matcher: [
        "/",
        "/estudiante/:path*",
        "/monitor/:path*",
        "/docente/:path*",
        "/admin/:path*",
    ],
};
