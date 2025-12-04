import { DefaultSession, DefaultUser } from "next-auth";
import { JWT, DefaultJWT } from "next-auth/jwt";

declare module "next-auth" {
    interface Session {
        user: {
            id: string;
            rol: "estudiante" | "monitor" | "docente" | "admin";
        } & DefaultSession["user"];
    }

    interface User extends DefaultUser {
        rol: "estudiante" | "monitor" | "docente" | "admin";
    }
}

declare module "next-auth/jwt" {
    interface JWT extends DefaultJWT {
        rol: "estudiante" | "monitor" | "docente" | "admin";
        id: string;
    }
}
