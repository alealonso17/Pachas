// Los colores de las personas: el oscuro (fondo) se guarda en Mongo; el claro es para letras y chips.
export const personColors = [
    { name: "Violet", hex: "#2E1065", light: "#C4B5FD" },
    { name: "Orange", hex: "#431407", light: "#FDBA74" },
    { name: "Blue", hex: "#172554", light: "#93C5FD" },
    { name: "Green", hex: "#022C22", light: "#6EE7B7" },
    { name: "Pink", hex: "#500724", light: "#F9A8D4" },
];

// Los perfiles antiguos guardaban el color por nombre ("violet"); los nuevos, en hex ("#2E1065")
const byName: Record<string, string> = { violet: "#2E1065", orange: "#431407", blue: "#172554", green: "#022C22", pink: "#500724" };
export const toHex = (color?: string) => (color?.startsWith("#") ? color : byName[color ?? ""] ?? "#2E1065");
