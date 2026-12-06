export interface PublicPostRow {
  id: string; title?: string; body: string; original_language: string;
  is_anonymous: boolean; public_author_name: string | null;
}
export function toPublicPost(row: PublicPostRow) {
  return { id: row.id, ...(row.title === undefined ? {} : { title: row.title }), body: row.body,
    originalLanguage: row.original_language, isAnonymous: row.is_anonymous,
    authorName: row.is_anonymous ? null : row.public_author_name };
}
export type PublicPost = ReturnType<typeof toPublicPost>;
