// "5 Mukhi Rudraksh Mala" -> "5-mukhi-rudraksh-mala"
export function slugify(text: string) {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
}