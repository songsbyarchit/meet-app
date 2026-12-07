"use client";

import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { UserProfile } from "@/types";
import { MOCK_USER, ALL_USERS } from "@/lib/mock";

const KEY = "meet_active_user_id";

interface ActiveUserCtx {
  activeUser: UserProfile;
  setActiveUser: (user: UserProfile) => void;
}

const Ctx = createContext<ActiveUserCtx>({
  activeUser: MOCK_USER,
  setActiveUser: () => {},
});

export function ActiveUserProvider({ children }: { children: ReactNode }) {
  const [activeUser, setActiveUserState] = useState<UserProfile>(MOCK_USER);

  useEffect(() => {
    const stored = localStorage.getItem(KEY);
    if (stored) {
      const found = ALL_USERS.find((u) => u.id === stored);
      if (found) setActiveUserState(found);
    }
  }, []);

  function setActiveUser(user: UserProfile) {
    setActiveUserState(user);
    localStorage.setItem(KEY, user.id);
  }

  return <Ctx.Provider value={{ activeUser, setActiveUser }}>{children}</Ctx.Provider>;
}

export function useActiveUser() {
  return useContext(Ctx);
}
