"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

export type NavTheme = "dark" | "light";

interface ChapterRegistration {
  id: string;
  theme: NavTheme;
  zIndex: number;
  order: number;
  visible: boolean;
}

export interface NavbarThemeContextValue {
  navTheme: NavTheme;
  registerChapter: (
    id: string,
    theme: NavTheme,
    isVisible: boolean,
    zIndex?: number,
  ) => void;
  unregisterChapter: (id: string) => void;
}

const NavbarThemeContext = createContext<NavbarThemeContextValue | null>(null);

export function NavbarThemeProvider({
  children,
  defaultTheme = "dark",
}: {
  children: ReactNode;
  defaultTheme?: NavTheme;
}) {
  const chaptersRef = useRef<Map<string, ChapterRegistration>>(new Map());
  const orderCounterRef = useRef(0);
  const [navTheme, setNavTheme] = useState<NavTheme>(defaultTheme);

  const recomputeTheme = useCallback(() => {
    const visibleChapters = Array.from(chaptersRef.current.values()).filter(
      (c) => c.visible,
    );
    if (visibleChapters.length === 0) return;

    // During sticky curtain stacking, the incoming chapter on top (highest zIndex / DOM order)
    // owns the floating navbar theme the moment it reaches the top nav band.
    visibleChapters.sort((a, b) => {
      if (b.zIndex !== a.zIndex) return b.zIndex - a.zIndex;
      return b.order - a.order;
    });

    const active = visibleChapters[0];
    if (active) {
      setNavTheme((prev) => (prev === active.theme ? prev : active.theme));
    }
  }, []);

  const registerChapter = useCallback(
    (id: string, theme: NavTheme, isVisible: boolean, zIndex = 1) => {
      const existing = chaptersRef.current.get(id);
      if (existing) {
        existing.theme = theme;
        existing.visible = isVisible;
        existing.zIndex = zIndex;
      } else {
        orderCounterRef.current += 1;
        chaptersRef.current.set(id, {
          id,
          theme,
          zIndex,
          order: orderCounterRef.current,
          visible: isVisible,
        });
      }
      recomputeTheme();
    },
    [recomputeTheme],
  );

  const unregisterChapter = useCallback(
    (id: string) => {
      chaptersRef.current.delete(id);
      recomputeTheme();
    },
    [recomputeTheme],
  );

  const value = useMemo<NavbarThemeContextValue>(
    () => ({
      navTheme,
      registerChapter,
      unregisterChapter,
    }),
    [navTheme, registerChapter, unregisterChapter],
  );

  return (
    <NavbarThemeContext.Provider value={value}>
      {children}
    </NavbarThemeContext.Provider>
  );
}

export function useNavbarTheme(): NavbarThemeContextValue {
  const ctx = useContext(NavbarThemeContext);
  if (!ctx) {
    return {
      navTheme: "dark",
      registerChapter: () => {},
      unregisterChapter: () => {},
    };
  }
  return ctx;
}
