import { withAuth } from "next-auth/middleware";

export default withAuth({ pages: { signIn: "/auth/sign-in" } });

// App pages require a session; signed-out visitors are sent to /auth/sign-in.
export const config = {
    matcher: [
        "/dashboard/:path*",
        "/tasks/:path*",
        "/collections/:path*",
        "/calendar/:path*",
        "/analytics/:path*",
        "/settings/:path*",
        "/integrations/:path*",
        "/api/export/:path*",
    ],
};
