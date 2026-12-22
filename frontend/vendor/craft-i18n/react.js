"use client";
import { createContext, useContext, useState } from "react";
import { createI18n, isLanguage, languages, resolveLanguage } from "./index.js";

const Context = createContext(createI18n("en"));
export const LanguageProvider = Context.Provider;
export const useI18n = () => useContext(Context);

// The host supplies its own controls and authenticated save operation.
export function useLanguageSetting(preference, save) {
  const [status, setStatus] = useState("idle");
  async function change(next) {
    if (next === preference || status === "saving") return;
    setStatus("saving");
    try {
      await save(next);
      setStatus("saved");
    } catch {
      setStatus("error");
    }
  }
  return { status, change };
}

// For client-only products. Never copy an account setting into device storage.
export function useBrowserLanguage(account, save, catalogs) {
  const key = "craft.language";
  const [device, setDevice] = useState(() => {
    try { return localStorage.getItem(key); } catch { return null; }
  });
  const [saved, setSaved] = useState();
  const selected = save ? account : device;
  const preference = save && saved && saved.account === account ? saved.value
    : isLanguage(selected) ? selected : null;
  const { t, language } = createI18n(resolveLanguage(preference, navigator.languages), catalogs);
  const { status, change } = useLanguageSetting(preference, async next => {
    if (save) {
      await save(next);
      setSaved({ account, value: next });
    } else {
      if (next) localStorage.setItem(key, next);
      else localStorage.removeItem(key);
      setDevice(next);
    }
  });
  return {
    t, language, disabled: status === "saving", value: preference ?? "auto",
    options: Object.entries({ auto: t("Use device language"), ...languages })
      .map(([value, label]) => ({ value, label })),
    onValueChange: value => change(isLanguage(value) ? value : null),
    error: status === "error",
    message: t(status === "error" ? "Could not save language. Try again."
      : status === "saving" ? "Saving…" : status === "saved" ? "Language saved."
      : save ? "Applies to apps that use your Craft ID." : "Only on this device."),
  };
}
