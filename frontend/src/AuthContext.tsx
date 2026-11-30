import { createContext, useContext, useReducer, type ReactNode } from "react";
import { clearToken, getStoredToken, storeToken } from "./api";

type AuthState = { token: string | null };
type AuthAction = { type: "login"; token: string } | { type: "logout" };

function authReducer(_state: AuthState, action: AuthAction): AuthState {
  switch (action.type) {
    case "login":
      return { token: action.token };
    case "logout":
      return { token: null };
  }
}

type AuthContextValue = {
  token: string | null;
  login: (token: string) => void;
  logout: () => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(authReducer, {
    token: getStoredToken(),
  });

  function login(token: string) {
    storeToken(token);
    dispatch({ type: "login", token });
  }

  function logout() {
    clearToken();
    dispatch({ type: "logout" });
  }

  return (
    <AuthContext.Provider value={{ token: state.token, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return context;
}
