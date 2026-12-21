"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@seenly/db";
import { auth } from "./server";

export async function updateProfileAction(_: string, form: FormData) {
  const userId = (await auth())?.user?.id;
  if (!userId) return "error";

  const name = form.get("name");
  const username = form.get("username");
  if (typeof name !== "string" || !name.trim() || name.trim().length > 80) return "nameRules";
  if (typeof username !== "string" || !/^[a-zA-Z0-9_-]{3,32}$/.test(username)) return "usernameRules";

  try {
    await prisma.user.update({ where: { id: userId }, data: { name: name.trim(), username: username.toLowerCase() } });
    revalidatePath("/", "layout");
    return "saved";
  } catch (error) {
    return typeof error === "object" && error !== null && "code" in error && error.code === "P2002" ? "usernameTaken" : "error";
  }
}
