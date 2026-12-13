/**
 * Inserts a <br /> tag after the first occurrence of a period followed by space(s).
 *
 * @param text - The input string to be formatted.
 * @returns The formatted string with a <br /> tag inserted.
 */

export function addLineBreakAfterPeriod(text: string): string {
  // Regular expression to match a period followed by one or more spaces
  const regex = /\.\s+/;

  // Replace the first occurrence with '.<br />'
  return text.replace(regex, '.<br />');
}

/**
 * Capitalizes the first letter of each word in a string, replacing hyphens with spaces.
 * Example: "study-groups" -> "Study Groups"
 */
export const capitalizeWords = (currentPath: string): string => {
  return currentPath
    .split('-') // Split by hyphen
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()) // Capitalize each word
    .join(' '); // Join with space
};

export const formatMonth = (month: string): string =>
  month.charAt(0) + month.slice(1).toLowerCase();

const EVENT_TYPE_LABELS: Record<string, string> = {
  IN_PERSON: 'In person',
  ONLINE_MEETUP: 'Online',
  HYBRID: 'Hybrid',
};

export const formatEventType = (eventType: string): string => {
  if (!eventType) return '';
  if (Object.hasOwn(EVENT_TYPE_LABELS, eventType)) {
    return EVENT_TYPE_LABELS[eventType];
  }
  const words = eventType.toLowerCase().split('_').filter(Boolean).join(' ');
  return words.charAt(0).toUpperCase() + words.slice(1);
};
