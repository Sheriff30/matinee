import { Bookmark, type LucideIcon } from 'lucide-react';

/** A person's own pages. */
export const ACCOUNT_LINKS: { path: string; label: string; Icon: LucideIcon }[] = [
  { path: '/bookmarked', label: 'account.bookmarked', Icon: Bookmark },
];
