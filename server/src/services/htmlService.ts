import TurndownService from 'turndown';
import { gfm } from 'turndown-plugin-gfm';
import { sanitizeHtml } from '../utils/sanitizer';

const turndownService = new TurndownService({
  headingStyle: 'atx',
  codeBlockStyle: 'fenced'
});
turndownService.use(gfm);

export const convertHtmlToMarkdown = async (html: string): Promise<string> => {
  const sanitizedHtml = sanitizeHtml(html);
  return turndownService.turndown(sanitizedHtml);
};
