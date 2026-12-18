export default function questShareUrl(slug: string): string {
  return `${window.location.origin}/q/${slug}`
}
