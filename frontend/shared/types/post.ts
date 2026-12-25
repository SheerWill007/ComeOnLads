export type PostKind = 'do' | 'have'

export interface PostInput {
  title: string
  kind: PostKind
  body: string
  imageId: string | null
}

export interface PostSummary {
  slug: string
  title: string
  kind: PostKind
  createdAt: string
  imageId: string | null
}

export interface Post extends PostSummary {
  body: string
}

export interface Site {
  heroImageId: string | null
}

/** The id of a saved photo, a new file that isn't saved yet, or no photo. */
export type Photo = string | File | null
