// Catalog keys are English source text. Never insert translations as raw HTML.
export const languages = Object.freeze({ en: "English", es: "Español" });
export const isLanguage = value => typeof value === "string" && Object.hasOwn(languages, value);

export function resolveLanguage(preference, accepted = "") {
  if (isLanguage(preference)) return preference;
  const candidates = (Array.isArray(accepted) ? accepted : accepted.split(","))
    .map(item => /^\s*([a-z]{2})(?:-[a-z\d]{1,8})*(?:\s*;\s*q=(0(?:\.\d{0,3})?|1(?:\.0{0,3})?))?\s*$/i.exec(item))
    .filter(Boolean)
    .map(([, language, q]) => [language.toLowerCase(), Number(q ?? 1)])
    .filter(([language, weight]) => weight > 0 && isLanguage(language));
  return candidates.sort((a, b) => b[1] - a[1])[0]?.[0] ?? "en";
}

const spanish = {
  "Language": "Idioma",
  "Use device language": "Usar el idioma del dispositivo",
  "Only on this device.": "Solo en este dispositivo.",
  "Save language": "Guardar idioma",
  "Saving…": "Guardando…",
  "Language saved.": "Idioma guardado.",
  "Could not save language. Try again.": "No se pudo guardar el idioma. Vuelve a intentarlo.",
  "Applies to apps that use your Craft ID.": "Se aplica a las aplicaciones que usan tu Craft ID.",
  "Continue with Craft ID": "Continuar con Craft ID",
  "Create a Craft ID": "Crear un Craft ID",
  "Sign in": "Iniciar sesión",
  "Sign out": "Cerrar sesión",
  "Skip to content": "Saltar al contenido",
  "Settings": "Ajustes",
  "Profile": "Perfil",
  "Account": "Cuenta",
  "Save": "Guardar",
  "Cancel": "Cancelar",
  "Close": "Cerrar",
  "Search": "Buscar",
  "Delete": "Eliminar",
  "Download": "Descargar",
  "Share": "Compartir",
  "Loading…": "Cargando…",
};

function format(message, values) {
  return message.replace(/\{([\w]+)\}/g, (token, key) =>
    values && Object.hasOwn(values, key) ? String(values[key]) : token);
}

// A separate instance per request prevents one server render changing another's UI.
export function createI18n(language, catalogs = {}, region = language) {
  const catalog = language === "en" ? {} : catalogs[language] ?? {};
  const common = language === "es" ? spanish : {};
  const lookup = key => Object.hasOwn(catalog, key) ? catalog[key]
    : Object.hasOwn(common, key) ? common[key] : undefined;
  const t = (source, values, context) => format(
    (context && lookup(context + "\t" + source)) || lookup(source) || source, values);
  const tn = (n, one, other, values) => {
    const pair = lookup("@plural\t" + one + "|" + other);
    const forms = pair?.split("|");
    // Both pilot languages use singular for one, plural otherwise.
    const text = forms?.length === 2 ? forms[n === 1 ? 0 : 1] : n === 1 ? one : other;
    return format(text, { ...values, n: new Intl.NumberFormat(region).format(n) });
  };
  return { language, t, tn,
    number: (value, options) => new Intl.NumberFormat(region, options).format(value),
    date: (value, options) => new Intl.DateTimeFormat(region, options).format(value),
  };
}
