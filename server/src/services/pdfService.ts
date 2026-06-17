import pdf from 'pdf-parse';

export const convertPdfToMarkdown = async (buffer: Buffer): Promise<string> => {
  // @ts-ignore
  const data = await pdf(buffer);

  const text = data.text;

  const cleanedText = text
    .replace(/\n\s*\n/g, '\n\n')
    .trim();

  return cleanedText;
};
