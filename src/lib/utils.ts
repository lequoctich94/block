// Utility function để merge Tailwind classes
// Sẽ thêm clsx và tailwind-merge sau khi cần

export function cn(...classes: (string | undefined | null | false)[]): string {
  return classes.filter(Boolean).join(' ');
}

