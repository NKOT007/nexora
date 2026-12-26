export const TZ = "Africa/Douala"; // UTC+1 toute l'année
export const fromInput = (v: string) => new Date(`${v}:00+01:00`);
export const fmt = (v: string) => new Intl.DateTimeFormat("fr-FR", { timeZone: TZ, dateStyle: "medium", timeStyle: "short" }).format(new Date(v));
export const day = (v: string) => new Intl.DateTimeFormat("fr-FR", { timeZone: TZ, weekday: "long", day: "numeric", month: "long", year: "numeric" }).format(new Date(v));
