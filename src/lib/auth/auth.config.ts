import { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import prisma from "@/lib/db";
import { comparePassword } from "./password";

export const authOptions: NextAuthOptions = {
    providers: [
        CredentialsProvider({
            name: "Credentials",
            credentials: {
                correo_electronico: { label: "Correo", type: "email" },
                contrasena: { label: "Contraseña", type: "password" }
            },
            async authorize(credentials) {
                if (!credentials?.correo_electronico || !credentials?.contrasena) {
                    throw new Error("Credenciales inválidas");
                }

                const usuario = await prisma.usuario.findFirst({
                    where: {
                        correo_electronico: credentials.correo_electronico
                    }
                });

                if (!usuario) {
                    return null;
                }

                const passwordMatch = await comparePassword(credentials.contrasena, usuario.contrasena);

                if (!passwordMatch) {
                    return null;
                }

                return {
                    id: usuario.id.toString(),
                    email: usuario.correo_electronico,
                    name: `${usuario.nombre} ${usuario.apellido}`,
                    rol: usuario.rol,
                };
            }
        })
    ],
    callbacks: {
        async jwt({ token, user }) {
            if (user) {
                token.rol = (user as any).rol;
                token.id = user.id;
            }
            return token;
        },
        async session({ session, token }) {
            if (session.user) {
                (session.user as any).rol = token.rol;
                (session.user as any).id = token.id;
            }
            return session;
        }
    },
    pages: {
        signIn: "/login",
    },
    session: {
        strategy: "jwt",
    },
    secret: process.env.NEXTAUTH_SECRET,
};
