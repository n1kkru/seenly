import NextAuth from "next-auth";
import Yandex from "next-auth/providers/yandex";
import { PrismaAdapter } from "@auth/prisma-adapter";
import { prisma } from "@seenly/db";

const yandexId = process.env.AUTH_YANDEX_ID;
const yandexSecret = process.env.AUTH_YANDEX_SECRET;
export const yandexConfigured = Boolean(yandexId && yandexSecret);

export const { handlers, auth, signIn, signOut } = NextAuth({
  adapter: PrismaAdapter(prisma),
  providers: [
    ...(yandexId && yandexSecret
      ? [
          Yandex({
            authorization: "https://oauth.yandex.ru/authorize?scope=login:info",
            clientId: yandexId,
            clientSecret: yandexSecret,
          }),
        ]
      : []),
  ],
  pages: {
    signIn: "/login",
    error: "/login",
  },
  callbacks: {
    session({ session, user }) {
      if (session.user) {
        session.user.id = user.id;
      }
      return session;
    },
  },
});
