"use client";

import { createContext, useContext, type ReactNode } from "react";
import type { NavFeaturedPostsMap } from "@/lib/blog-types";

const NavFeaturedPostsContext = createContext<NavFeaturedPostsMap>({});

export function NavFeaturedPostsProvider({
  posts,
  children,
}: {
  posts: NavFeaturedPostsMap;
  children: ReactNode;
}) {
  return (
    <NavFeaturedPostsContext.Provider value={posts}>
      {children}
    </NavFeaturedPostsContext.Provider>
  );
}

export function useNavFeaturedPosts(): NavFeaturedPostsMap {
  return useContext(NavFeaturedPostsContext);
}
