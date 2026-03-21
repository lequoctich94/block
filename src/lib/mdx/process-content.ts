import { highlightCode } from './syntax-highlight';

/**
 * Process MDX content and highlight code blocks
 * Returns content with code blocks replaced by placeholders and a map of highlighted code
 */
export async function processMDXContent(content: string): Promise<string> {
  const codeBlockRegex = /```(\w+)?\n([\s\S]*?)```/g;
  let processedContent = content;
  const codeBlocks: Array<{ placeholder: string; lang: string; code: string }> = [];
  let blockIndex = 0;

  // Replace code blocks with placeholders and collect them
  processedContent = processedContent.replace(codeBlockRegex, (match, lang, code) => {
    const placeholder = `__CODE_BLOCK_${blockIndex}__`;
    codeBlocks.push({
      placeholder,
      lang: lang || 'text',
      code: code.trim(),
    });
    blockIndex++;
    return placeholder;
  });

  // Process all code blocks in parallel
  const highlightedBlocks = await Promise.all(
    codeBlocks.map(async (block) => {
      const highlighted = await highlightCode(block.code, block.lang);
      return {
        placeholder: block.placeholder,
        html: highlighted,
      };
    })
  );

  // Replace placeholders with highlighted HTML
  highlightedBlocks.forEach(({ placeholder, html }) => {
    processedContent = processedContent.replace(placeholder, html);
  });

  return processedContent;
}
