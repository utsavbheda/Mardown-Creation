import TurndownService from 'turndown';
import { gfm } from 'turndown-plugin-gfm';
import * as mammoth from 'mammoth';
import { sanitizeHtml } from '../utils/sanitizer';

const turndownService = new TurndownService({
  headingStyle: 'atx',
  codeBlockStyle: 'fenced'
});
turndownService.use(gfm);

export const convertDocxToMarkdown = async (buffer: Buffer): Promise<string> => {
  const result = await mammoth.convertToHtml({ buffer });
  const sanitizedHtml = sanitizeHtml(result.value);
  return turndownService.turndown(sanitizedHtml);
};
