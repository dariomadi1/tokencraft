export type Language = "en" | "es" | "fr" | "de" | "pt-BR";
export type Preference = Language | null;
export type Catalog = Readonly<Record<string, string>>;
type Values = Record<string, string | number>;
export const languages: Readonly<Record<Language, string>>;
export function isLanguage(value: unknown): value is Language;
export function resolveLanguage(preference: unknown, accepted?: string | readonly string[]): Language;
export function createI18n(language: Language, catalogs?: Partial<Record<Language, Catalog>>, region?: string): {
  language: Language;
  t(source: string, values?: Values, context?: string): string;
  tn(n: number, one: string, other: string, values?: Values): string;
  number(value: number | bigint, options?: Intl.NumberFormatOptions): string;
  date(value: Date | number, options?: Intl.DateTimeFormatOptions): string;
};
export type I18n = ReturnType<typeof createI18n>;
