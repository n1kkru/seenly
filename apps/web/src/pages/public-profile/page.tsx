import { Text } from "@/shared/ui/text/text";
import { Title } from "@/shared/ui/title/title";
export default async function PublicProfilePage({
  params,
}: {
  params: Promise<{ locale: string; username: string }>;
}) {
  const { username } = await params;
  return (
    <div className="flex flex-col gap-2">
      <Title tag="h1" size="28">@{username}</Title>
      <Text size="14" color="secondary">Public library shell. Ratings visible, Want list hidden.</Text>
    </div>
  );
}
