import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

import { ensureAnonymousSession } from "./anonymous-session";
import { getErrorMessage } from "./error-message";

export type SessionState =
  | { status: "connecting" }
  | { status: "ready"; userId: string }
  | { status: "error"; errorMessage: string };

const SessionContext = createContext<SessionState>({ status: "connecting" });

export function useSessionState(): SessionState {
  return useContext(SessionContext);
}

export function SessionProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<SessionState>({ status: "connecting" });

  useEffect(() => {
    let isActive = true;

    ensureAnonymousSession()
      .then((session) => {
        if (isActive) setState({ status: "ready", userId: session.user.id });
      })
      .catch((error: unknown) => {
        if (isActive)
          setState({ status: "error", errorMessage: getErrorMessage(error) });
      });

    return () => {
      isActive = false;
    };
  }, []);

  return (
    <SessionContext.Provider value={state}>{children}</SessionContext.Provider>
  );
}
