// Catalog keys are English source text. Never insert translations as raw HTML.
export const languages = Object.freeze({ en: "English", es: "Español", fr: "Français", de: "Deutsch", "pt-BR": "Português (Brasil)" });
export const isLanguage = value => typeof value === "string" && Object.hasOwn(languages, value);

export function resolveLanguage(preference, accepted = "") {
  if (isLanguage(preference)) return preference;
  const candidates = (Array.isArray(accepted) ? accepted : accepted.split(","))
    .map(item => /^\s*([a-z]{2})(?:-[a-z\d]{1,8})*(?:\s*;\s*q=(0(?:\.\d{0,3})?|1(?:\.0{0,3})?))?\s*$/i.exec(item))
    .filter(Boolean)
    .map(([, language, q]) => [language.toLowerCase() === "pt" ? "pt-BR" : language.toLowerCase(), Number(q ?? 1)])
    .filter(([language, weight]) => weight > 0 && isLanguage(language));
  return candidates.sort((a, b) => b[1] - a[1])[0]?.[0] ?? "en";
}

const shared = {
  "es": {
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
    "Loading…": "Cargando…"
  },
  "fr": {
    "Language": "Langue",
    "Use device language": "Utiliser la langue de l’appareil",
    "Only on this device.": "Sur cet appareil uniquement.",
    "Save language": "Enregistrer la langue",
    "Saving…": "Enregistrement…",
    "Language saved.": "Langue enregistrée.",
    "Could not save language. Try again.": "Impossible d’enregistrer la langue. Réessayez.",
    "Applies to apps that use your Craft ID.": "S’applique aux applications qui utilisent votre Craft ID.",
    "Continue with Craft ID": "Continuer avec Craft ID",
    "Create a Craft ID": "Créer un Craft ID",
    "Sign in": "Se connecter",
    "Sign out": "Se déconnecter",
    "Skip to content": "Aller au contenu",
    "Settings": "Paramètres",
    "Profile": "Profil",
    "Account": "Compte",
    "Save": "Enregistrer",
    "Cancel": "Annuler",
    "Close": "Fermer",
    "Search": "Rechercher",
    "Delete": "Supprimer",
    "Download": "Télécharger",
    "Share": "Partager",
    "Loading…": "Chargement…"
  },
  "de": {
    "Language": "Sprache",
    "Use device language": "Gerätesprache verwenden",
    "Only on this device.": "Nur auf diesem Gerät.",
    "Save language": "Sprache speichern",
    "Saving…": "Wird gespeichert…",
    "Language saved.": "Sprache gespeichert.",
    "Could not save language. Try again.": "Sprache konnte nicht gespeichert werden. Versuche es erneut.",
    "Applies to apps that use your Craft ID.": "Gilt für Apps, die deine Craft ID verwenden.",
    "Continue with Craft ID": "Mit Craft ID fortfahren",
    "Create a Craft ID": "Craft ID erstellen",
    "Sign in": "Anmelden",
    "Sign out": "Abmelden",
    "Skip to content": "Zum Inhalt",
    "Settings": "Einstellungen",
    "Profile": "Profil",
    "Account": "Konto",
    "Save": "Speichern",
    "Cancel": "Abbrechen",
    "Close": "Schließen",
    "Search": "Suchen",
    "Delete": "Löschen",
    "Download": "Herunterladen",
    "Share": "Teilen",
    "Loading…": "Wird geladen…"
  },
  "pt-BR": {
    "Language": "Idioma",
    "Use device language": "Usar o idioma do dispositivo",
    "Only on this device.": "Apenas neste dispositivo.",
    "Save language": "Salvar idioma",
    "Saving…": "Salvando…",
    "Language saved.": "Idioma salvo.",
    "Could not save language. Try again.": "Não foi possível salvar o idioma. Tente novamente.",
    "Applies to apps that use your Craft ID.": "Aplica-se aos apps que usam seu Craft ID.",
    "Continue with Craft ID": "Continuar com o Craft ID",
    "Create a Craft ID": "Criar um Craft ID",
    "Sign in": "Entrar",
    "Sign out": "Sair",
    "Skip to content": "Ir para o conteúdo",
    "Settings": "Configurações",
    "Profile": "Perfil",
    "Account": "Conta",
    "Save": "Salvar",
    "Cancel": "Cancelar",
    "Close": "Fechar",
    "Search": "Pesquisar",
    "Delete": "Excluir",
    "Download": "Baixar",
    "Share": "Compartilhar",
    "Loading…": "Carregando…"
  }
};

function format(message, values) {
  return message.replace(/\{([\w]+)\}/g, (token, key) =>
    values && Object.hasOwn(values, key) ? String(values[key]) : token);
}

// A separate instance per request prevents one server render changing another's UI.
export function createI18n(language, catalogs = {}, region = language) {
  const catalog = language === "en" ? {} : catalogs[language] ?? {};
  const common = shared[language] ?? {};
  const lookup = key => Object.hasOwn(catalog, key) ? catalog[key]
    : Object.hasOwn(common, key) ? common[key] : undefined;
  const t = (source, values, context) => format(
    (context && lookup(context + "\t" + source)) || lookup(source) || source, values);
  const tn = (n, one, other, values) => {
    const pair = lookup("@plural\t" + one + "|" + other);
    const forms = pair?.split("|");
    const singular = new Intl.PluralRules(language).select(n) === "one";
    const text = forms?.length === 2 ? forms[singular ? 0 : 1] : n === 1 ? one : other;
    return format(text, { ...values, n: new Intl.NumberFormat(region).format(n) });
  };
  return { language, t, tn,
    number: (value, options) => new Intl.NumberFormat(region, options).format(value),
    date: (value, options) => new Intl.DateTimeFormat(region, options).format(value),
  };
}
