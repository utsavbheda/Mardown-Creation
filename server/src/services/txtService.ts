export const convertTxtToMarkdown = async (text: string): Promise<string> => {
  // Preserve paragraphs: split by double newlines and wrap in markdown paragraphs
  // Preserve line breaks within paragraphs: replace single newlines with spaces or keep them?
  // Usually, Markdown treates single newlines as spaces unless there are two spaces at the end.

  const paragraphs = text.split(/\r?\n\s*\r?\n/);

  const formattedMarkdown = paragraphs
    .map(p => p.trim())
    .filter(p => p.length > 0)
    .join('\n\n');

  return formattedMarkdown;
};
