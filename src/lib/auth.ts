import { prisma } from "@/lib/db";
import { NextAuthOptions } from "next-auth";
import GoogleProvider from "next-auth/providers/google";

export const authOptions: NextAuthOptions = {
    providers: [
        GoogleProvider({
            clientId: process.env.GOOGLE_CLIENT_ID || "",
            clientSecret: process.env.GOOGLE_CLIENT_SECRET || ""
        })
    ],
    session: {
        strategy: "jwt"
    },
    debug: process.env.NODE_ENV === "development",
    logger: {
        error(code, ...message) {
            console.error("NEXTAUTH_ERROR", code, ...message);
        }
    },
    callbacks: {
        async signIn({ user }) {
            if (!user.email) return false;

            await prisma.user.upsert({
                where: { email: user.email },
                update: {
                    name: user.name,
                    image: user.image
                },
                create: {
                    email: user.email,
                    name: user.name,
                    image: user.image
                }
            });

            return true;
        },
        async session({ session, token }) {
            if (session.user?.email) {
                const dbUser = await prisma.user.findUnique({ where: { email: session.user.email } });
                if (dbUser) {
                    session.user.id = dbUser.id;
                }
            }
            if (!session.user.id && token.sub) {
                session.user.id = token.sub;
            }
            return session;
        }
    },
    pages: {
        signIn: "/"
    }
};
