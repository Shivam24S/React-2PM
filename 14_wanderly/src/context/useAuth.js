import { createContext, useContext } from "react";

export const authContext = createContext({
  user: null,
  loading: true,
});

export function useAuth() {
  return useContext(authContext);
}
