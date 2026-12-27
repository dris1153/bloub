import { createContext, useContext } from "react";
import type { ComponentType } from "react";

import { en } from "./en";
import { zh } from "./zh";

const languages = {
  en: { ...en, base: "" },
  zh: { ...zh, base: "/zh" },
};

type Locale = keyof typeof languages;

const Language = createContext(languages.en);

function currentLocale(locale: string | undefined): Locale {
  return locale === "zh" ? "zh" : "en";
}

function localized<P extends object>(Component: ComponentType<P>) {
  return function Localized(props: P & { locale: Locale }) {
    return (
      <Language value={languages[props.locale]}>
        <Component {...props} />
      </Language>
    );
  };
}

function useText() {
  return useContext(Language);
}

export { currentLocale, languages, localized, useText };
export type { Locale };
