import { Moon, Sun } from "lucide-react";

import { Button } from "@/components/ui/button";

const KEY = "lp-theme";

/** Ustawia motyw przed pierwszym malowaniem, żeby strona nie mignęła. */
export const themeScript = `(function(){try{var t=localStorage.getItem('${KEY}');var d=t?t==='dark':window.matchMedia('(prefers-color-scheme: dark)').matches;document.documentElement.classList.toggle('dark',d)}catch(e){}})()`;

export function ThemeToggle() {
  const toggle = () => {
    const dark = document.documentElement.classList.toggle("dark");
    try {
      localStorage.setItem(KEY, dark ? "dark" : "light");
    } catch {
      // Tryb prywatny: motyw działa do końca wizyty.
    }
  };

  return (
    <Button
      variant="outline"
      size="icon"
      onClick={toggle}
      aria-label="Przełącz tryb ciemny"
      title="Przełącz tryb ciemny"
    >
      <Moon className="dark:hidden" />
      <Sun className="hidden dark:block" />
    </Button>
  );
}
