"use server";

import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { prisma } from "@seenly/db";
import { auth, testPasswordEnabled, testSessionPrefix } from "./server";

function derive(password: string, salt: string) {
  return new Promise<Buffer>((resolve, reject) => {
    scrypt(password, salt, 64, { N: 131072, r: 8, p: 1, maxmem: 160 * 1024 * 1024 },
      (error, key) => error ? reject(error) : resolve(key));
  });
}

// Local development runs in one process. Bound memory and attempts across both forms.
let busy = false;
let attempts: number[] = [];

export async function passwordAction(_: string, form: FormData) {
  const request = await headers();
  if (!testPasswordEnabled || request.get("host") !== "localhost:3000"
    || request.get("origin") !== "http://localhost:3000" || (await auth())?.user) return "error";

  const mode = form.get("mode");
  const login = form.get("username");
  const password = form.get("password");
  const locale = form.get("locale") === "en" ? "en" : "ru";
  if ((mode !== "register" && mode !== "login") || typeof login !== "string"
    || !/^[a-zA-Z0-9_-]{3,32}$/.test(login) || typeof password !== "string"
    || password.length < 12 || password.length > 128) return "rules";

  const now = Date.now();
  attempts = attempts.filter(time => now - time < 60000);
  if (busy || attempts.length >= 12) return "limit";
  attempts.push(now);
  busy = true;
  try {
    const username = login.toLowerCase();
    const user = await prisma.user.findUnique({
      where: { username }, select: { id: true, password: { select: { hash: true } } },
    });
    const [salt, stored] = user?.password?.hash.split(":") ?? [randomBytes(16).toString("hex")];
    const key = await derive(password, salt);
    const sessionToken = testSessionPrefix + randomBytes(32).toString("hex");
    const expires = new Date(now + 24 * 60 * 60 * 1000);
    if (mode === "register") {
      if (user) return "taken";
      await prisma.user.create({ data: {
        username, name: login, locale,
        password: { create: { hash: salt + ":" + key.toString("hex") } },
        sessions: { create: { sessionToken, expires } },
      } });
    } else {
      if (!user || !stored || !timingSafeEqual(key, Buffer.from(stored, "hex"))) return "invalid";
      await prisma.session.create({ data: { userId: user.id, sessionToken, expires } });
    }
    (await cookies()).set("authjs.session-token", sessionToken, {
      httpOnly: true, sameSite: "lax", path: "/", expires,
    });
  } catch {
    return "error";
  } finally {
    busy = false;
  }
  redirect(locale === "en" ? "/en/me" : "/me");
}
