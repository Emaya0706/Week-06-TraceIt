import { createContext, useContext, useState } from "react";
import { demoUsers } from "../data";
import { readStorage, useStorage } from "../hooks/useStorage";

const AuthContext = createContext();
const storageKey = "traceit-v2-accounts";

// This is a browser-only practice application. Use fictional credentials.
// A digest avoids storing passwords as plain text; real authentication requires a server.
async function passwordDigest(id, password) {
  const bytes = new TextEncoder().encode(id + ":" + password);
  const hash = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(hash)).join(".");
}

export function AuthProvider({ children }) {
  const [accountState, setAccountState] = useState(() =>
    readStorage(storageKey, { users: demoUsers, activeId: null }),
  );
  const storageError = useStorage(storageKey, accountState);
  const { users, activeId } = accountState;
  const user = users.find((person) => person.id === activeId);

  function getUser(id) {
    return users.find((person) => person.id === id);
  }

  async function login(username, password) {
    const name = username.trim().toLowerCase();
    const account = users.find((person) => person.username === name || person.email === name);
    if (!account) return "No account found. Check your username or register.";
    const matches = account.digest
      ? account.digest === (await passwordDigest(account.id, password))
      : password === "traceit";
    if (!matches) return "Incorrect password. Please try again.";
    setAccountState((current) => ({ ...current, activeId: account.id }));
  }

  async function register({ username, name, email, password }) {
    username = username.trim().toLowerCase();
    email = email.trim().toLowerCase();
    if (users.some((person) => person.username === username || person.email === email)) {
      return "This username or email is already registered.";
    }
    const id = crypto.randomUUID();
    const digest = await passwordDigest(id, password);
    const account = { id, username, name: name.trim(), email, digest, city: "" };
    setAccountState((current) => ({ users: [...current.users, account], activeId: id }));
  }

  function logout() {
    setAccountState((current) => ({ ...current, activeId: null }));
  }

  function updateProfile({ name, email, city }) {
    email = email.trim().toLowerCase();
    if (users.some((person) => person.id !== user.id && person.email === email)) {
      return "This email address is already in use.";
    }
    setAccountState((current) => ({
      ...current,
      users: current.users.map((person) =>
        person.id === user.id ? { ...person, name: name.trim(), email, city: city.trim() } : person,
      ),
    }));
  }

  return (
    <AuthContext.Provider
      value={{ user, getUser, login, register, logout, updateProfile, storageError }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
