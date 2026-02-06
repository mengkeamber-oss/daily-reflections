import { format, formatDistanceToNow, differenceInDays, startOfMonth, endOfMonth, startOfYear, endOfYear } from 'date-fns';
import { zhCN, enUS } from 'date-fns/locale';
import { MoodLevel } from '@/types';

export type MoodLevel = 1 | 2 | 3 | 4 | 5;

export function formatDate(
  date: string | Date,
  formatStr: string = 'yyyy-MM-dd',
  language: 'zh' | 'en' = 'zh'
): string {
  const dateObj = typeof date === 'string' ? new Date(date) : date;
  const locale = language === 'zh' ? zhCN : enUS;
  return format(dateObj, formatStr, { locale });
}

export function formatRelativeTime(
  date: string | Date,
  language: 'zh' | 'en' = 'zh'
): string {
  const dateObj = typeof date === 'string' ? new Date(date) : date;
  const locale = language === 'zh' ? zhCN : enUS;
  return formatDistanceToNow(dateObj, { locale, addSuffix: true });
}

export function formatMood(mood: MoodLevel, language: 'zh' | 'en' = 'zh'): string {
  const moodLabels = {
    zh: ['😢 很低落', '😔 低落', '😐 平静', '😊 不错', '😄 很棒'],
    en: ['😢 Very Low', '😔 Low', '😐 Neutral', '😊 Good', '😄 Excellent'],
  };
  return moodLabels[language][mood - 1];
}

export function getMoodColor(mood: MoodLevel): string {
  const colors = {
    1: 'bg-red-500',
    2: 'bg-orange-500',
    3: 'bg-yellow-500',
    4: 'bg-lime-500',
    5: 'bg-green-500',
  };
  return colors[mood];
}

export function getMoodEmoji(mood: MoodLevel): string {
  const emojis = {
    1: '😢',
    2: '😔',
    3: '😐',
    4: '😊',
    5: '😄',
  };
  return emojis[mood];
}

export function calculateAverageMood(moods: MoodLevel[]): number {
  if (moods.length === 0) return 0;
  const sum = moods.reduce((acc, mood) => acc + mood, 0);
  return Math.round((sum / moods.length) * 10) / 10;
}

export function getPeriodRange(
  periodType: 'month' | 'year',
  periodKey: string
): { start: Date; end: Date } {
  if (periodType === 'month') {
    const [year, month] = periodKey.split('-').map(Number);
    return {
      start: startOfMonth(new Date(year, month - 1)),
      end: endOfMonth(new Date(year, month - 1)),
    };
  } else {
    const year = Number(periodKey);
    return {
      start: startOfYear(new Date(year, 0)),
      end: endOfYear(new Date(year, 0)),
    };
  }
}

export function getCurrentPeriodKey(periodType: 'month' | 'year'): string {
  const now = new Date();
  if (periodType === 'month') {
    return format(now, 'yyyy-MM');
  } else {
    return format(now, 'yyyy');
  }
}

export function getDaysInMonth(year: number, month: number): number {
  return new Date(year, month, 0).getDate();
}

export function isToday(date: string | Date, userTimezone: string = 'UTC'): boolean {
  const dateObj = typeof date === 'string' ? new Date(date) : date;
  const today = new Date();
  const todayInTimezone = new Date(today.toLocaleString('en-US', { timeZone: userTimezone }));
  const dateInTimezone = new Date(dateObj.toLocaleString('en-US', { timeZone: userTimezone }));
  return (
    todayInTimezone.getFullYear() === dateInTimezone.getFullYear() &&
    todayInTimezone.getMonth() === dateInTimezone.getMonth() &&
    todayInTimezone.getDate() === dateInTimezone.getDate()
  );
}

export function truncateText(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength) + '...';
}

export function stripMarkdown(markdown: string): string {
  return markdown
    .replace(/^#+\s+/gm, '') // Headers
    .replace(/\*\*/g, '') // Bold
    .replace(/\*/g, '') // Italic
    .replace(/`/g, '') // Code
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1') // Links
    .replace(/\n/g, ' ') // Newlines
    .trim();
}

export function extractExcerpt(content: string, maxLength: number = 150): string {
  const plainText = stripMarkdown(content);
  return truncateText(plainText, maxLength);
}

export function cn(...classes: (string | boolean | undefined | null)[]): string {
  return classes.filter(Boolean).join(' ');
}

export function debounce<T extends (...args: any[]) => any>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout | null = null;
  return (...args: Parameters<T>) => {
    if (timeout) clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
}

export function throttle<T extends (...args: any[]) => any>(
  func: T,
  limit: number
): (...args: Parameters<T>) => void {
  let inThrottle: boolean;
  return (...args: Parameters<T>) => {
    if (!inThrottle) {
      func(...args);
      inThrottle = true;
      setTimeout(() => (inThrottle = false), limit);
    }
  };
}
