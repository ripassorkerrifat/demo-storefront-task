import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function stripHtmlAndLimit(
  html: string | null | undefined,
  maxLength: number = 150
): string {
  if (!html) return "";

  const decodeHtmlEntities = (value: string): string => {
    const namedEntities: Record<string, string> = {
      amp: "&",
      lt: "<",
      gt: ">",
      quot: '"',
      apos: "'",
      nbsp: " ",
    };

    return value.replace(/&(#x?[0-9a-fA-F]+|[a-zA-Z]+);/g, (match, entity) => {
      if (entity[0] === "#") {
        const isHex = entity[1]?.toLowerCase() === "x";
        const codePoint = Number.parseInt(
          entity.slice(isHex ? 2 : 1),
          isHex ? 16 : 10
        );
        return Number.isNaN(codePoint) ? match : String.fromCodePoint(codePoint);
      }

      return namedEntities[entity.toLowerCase()] ?? match;
    });
  };

  // Some backends return encoded tags like &lt;p&gt;...&lt;/p&gt;, decode first.
  let text = decodeHtmlEntities(html);

  // Strip scripts/styles/comments and then remove all remaining tags.
  text = text
    .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, " ")
    .replace(/<!--[\s\S]*?-->/g, " ")
    .replace(/<[^>]*>/g, " ");

  // Remove extra spaces/new lines
  text = text.replace(/\s+/g, " ").trim();

  // Limit length
  if (text.length > maxLength) {
    text = text.substring(0, maxLength).trim() + "...";
  }

  return text;
}