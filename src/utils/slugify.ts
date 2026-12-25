export function slugify(text: string) {
  return text
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "") // quita tildes: "Galicia en otoño" → "Galicia en otono"
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")  // espacios y símbolos → "-"
    .replace(/^-+|-+$/g, "");     // sin guiones al principio o al final
}