export type PostKind = 'do' | 'have'

export interface PostInput {
  title: string
  kind: PostKind
  body: string
}

export interface PostSummary {
  slug: string
  title: string
  kind: PostKind
  createdAt: string
}

export interface Post extends PostSummary {
  body: string
}
