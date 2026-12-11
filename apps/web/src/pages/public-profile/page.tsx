export default async function PublicProfilePage({
  params,
}: {
  params: Promise<{ locale: string; username: string }>;
}) {
  const { username } = await params;
  return (
    <div className="flex flex-col gap-2">
      <h1 className="text-2xl font-semibold">@{username}</h1>
      <p className="text-sm text-muted">Public library shell. Ratings visible, Want list hidden.</p>
    </div>
  );
}
