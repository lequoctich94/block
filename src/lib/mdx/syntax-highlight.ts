import { codeToHtml } from 'shiki';
import type { BundledLanguage, BundledTheme } from 'shiki';

export async function highlightCode(
  code: string,
  lang: string = 'text',
  theme: BundledTheme = 'github-dark'
): Promise<string> {
  try {
    const html = await codeToHtml(code, {
      lang: lang as BundledLanguage,
      theme: theme,
    });
    return html;
  } catch (error) {
    console.error('Error highlighting code:', error);
    // Fallback to plain code
    return `<pre class="bg-terminal-gray border border-terminal-border rounded-lg p-4 overflow-x-auto"><code class="font-mono text-sm text-terminal-cyan">${code}</code></pre>`;
  }
}
