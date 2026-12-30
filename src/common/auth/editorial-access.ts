export type RequestActor = { role?: { name: string } } | undefined;

export const EDITORIAL_ROLES = ['admin', 'editor'] as const;

export function canReviewDrafts(actor?: RequestActor): boolean {
  return actor?.role?.name === 'admin' || actor?.role?.name === 'editor';
}
