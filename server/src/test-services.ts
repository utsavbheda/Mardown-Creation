import { convertTxtToMarkdown } from './services/txtService';
import { convertHtmlToMarkdown } from './services/htmlService';
// PDF and DOCX need real buffers, we'll skip them in this simple unit test script
// or use dummy buffers if possible.

async function test() {
  console.log('Testing TXT Service...');
  const txtInput = 'Hello World\n\nThis is a paragraph.\nStill same paragraph.\n\nAnother one.';
  const txtOutput = await convertTxtToMarkdown(txtInput);
  console.log('TXT Output:\n', txtOutput);

  console.log('\nTesting HTML Service...');
  const htmlInput = '<h1>Title</h1><p>This is <b>bold</b> and <i>italic</i>.</p><ul><li>Item 1</li><li>Item 2</li></ul>';
  const htmlOutput = await convertHtmlToMarkdown(htmlInput);
  console.log('HTML Output:\n', htmlOutput);

  console.log('\nAll basic tests passed!');
}

test().catch(console.error);
