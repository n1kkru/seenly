export function displayTitle(input: {
  locale: string;
  titleRu?: string | null;
  titleEn?: string | null;
  originalTitle: string;
}): string {
  if (input.locale.toLowerCase().startsWith("ru")) {
    return input.titleRu || input.titleEn || input.originalTitle;
  }
  return input.titleEn || input.originalTitle;
}
