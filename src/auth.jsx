import { createContext, useContext, useEffect, useState, useCallback } from "react";

const STORAGE_KEY = "portal_token";
const TOKEN_LIFETIME = 5 * 60 * 1000; // 5 minutes

// Simulated user database (no backend)
const USERS = [
  { email: "admin@demo.com", password: "admin123", role: "admin" },
  { email: "viewer@demo.com", password: "viewer123", role: "viewer" },
];

// ---- Token engine (simulated JWT: header.payload.signature) ----
const sign = (exp) => btoa("sig-" + exp);

function issueToken(user) {
  const header = btoa(JSON.stringify({ alg: "HS256", typ: "JWT" }));
  const exp = Date.now() + TOKEN_LIFETIME;
  const payload = btoa(JSON.stringify({ sub: user.email, role: user.role, exp }));
  return `${header}.${payload}.${sign(exp)}`;
}

// Returns the payload if the token is well-formed, untampered and not expired
export function validateToken(token) {
  if (!token) return null;
  try {
    const [header, payload, signature] = token.split(".");
    if (!header || !payload || !signature) return null;
    const data = JSON.parse(atob(payload));
    if (signature !== sign(data.exp)) return null; // tampered
    if (data.exp < Date.now()) return null; // expired
    return data;
  } catch {
    return null;
  }
}

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [session, setSession] = useState(() =>
    validateToken(localStorage.getItem(STORAGE_KEY))
  );

  const logout = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setSession(null);
  }, []);

  // Simulated server round-trip
  const login = useCallback(async (email, password) => {
    await new Promise((r) => setTimeout(r, 600));
    const user = USERS.find((u) => u.email === email && u.password === password);
    if (!user) throw new Error("Invalid email or password");
    const token = issueToken(user);
    localStorage.setItem(STORAGE_KEY, token);
    setSession(validateToken(token));
  }, []);

  // Re-check the stored token every few seconds so an expired or edited token logs the user out
  useEffect(() => {
    if (!session) return;
    const id = setInterval(() => {
      if (!validateToken(localStorage.getItem(STORAGE_KEY))) logout();
    }, 3000);
    return () => clearInterval(id);
  }, [session, logout]);

  return (
    <AuthContext.Provider value={{ session, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
