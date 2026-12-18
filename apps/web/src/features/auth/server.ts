import NextAuth from "next-auth";
import Yandex from "next-auth/providers/yandex";
import { PrismaAdapter } from "@auth/prisma-adapter";
import { prisma } from "@seenly/db";

const yandexId = process.env.AUTH_YANDEX_ID;
const yandexSecret = process.env.AUTH_YANDEX_SECRET;
export const yandexConfigured = Boolean(yandexId && yandexSecret);
export const testPasswordEnabled = process.env.NODE_ENV === "development"
  && process.env.TEST_PASSWORD_AUTH === "true"
  && process.env.AUTH_URL === "http://localhost:3000";
export const testSessionPrefix = "local-test-";
const adapter = PrismaAdapter(prisma);

export const { handlers, auth, signIn, signOut } = NextAuth({
  adapter: {
    ...adapter,
    async getSessionAndUser(token) {
      if (!testPasswordEnabled && token.startsWith(testSessionPrefix)) return null;
      return adapter.getSessionAndUser!(token);
    },
  },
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
