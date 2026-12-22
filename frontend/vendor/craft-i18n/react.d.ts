import type { Provider } from "react";
import type { I18n, Preference } from "./index.js";
export const LanguageProvider: Provider<I18n>;
export function useI18n(): I18n;
export function useLanguageSetting(preference: Preference, save: (next: Preference) => Promise<void>): {
  status: "idle" | "saving" | "saved" | "error";
  change(next: Preference): Promise<void>;
};

export function useBrowserLanguage(account: unknown, save?: (next: Preference) => Promise<void>, catalogs?: Parameters<typeof import("./index.js").createI18n>[1]): {
  t: I18n["t"];
  language: I18n["language"];
  disabled: boolean;
  value: string;
  options: {value: string; label: string}[];
  onValueChange(value: string): Promise<void>;
  error: boolean;
  message: string;
};
