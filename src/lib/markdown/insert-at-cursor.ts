export function insertAtCursor(
  current: string,
  insertion: string,
  selectionStart: number,
  selectionEnd: number,
): { value: string; cursor: number } {
  const before = current.slice(0, selectionStart);
  const after = current.slice(selectionEnd);
  const value = `${before}${insertion}${after}`;
  const cursor = selectionStart + insertion.length;
  return { value, cursor };
}

export function toMarkdownImage(url: string, alt = 'image'): string {
  const safeAlt = alt.replace(/[\[\]]/g, '');
  return `\n\n![${safeAlt}](${url})\n\n`;
}
