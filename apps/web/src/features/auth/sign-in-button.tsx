import { signIn, yandexConfigured } from "./server";
import { Button } from "@/shared/ui/button";
import { Text } from "@/shared/ui/text/text";

export function SignInButton({ label, locale }: { label: string; locale: string }) {
  return (
    <form
      action={async () => {
        "use server";
        await signIn("yandex", { redirectTo: locale === "en" ? "/en/me" : "/me" });
      }}
    >
      <Button
        type="submit"
        disabled={!yandexConfigured}
      >
        <Text tag="span">{label}</Text>
      </Button>
    </form>
  );
}
