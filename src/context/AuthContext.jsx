import { createContext, useContext, useEffect, useState } from "react";
import { auth, db } from "../services/firebase";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { doc, onSnapshot } from "firebase/firestore";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [role, setRole] = useState(null);
  const [loading, setLoading] = useState(true);

  const logout = () => signOut(auth);

  useEffect(() => {
    let unsubRole = null;

    const unsubAuth = onAuthStateChanged(auth, (currentUser) => {
      // Cancelar la escucha del usuario anterior, si la hay
      if (unsubRole) {
        unsubRole();
        unsubRole = null;
      }

      if (!currentUser) {
        setUser(null);
        setRole(null);
        setLoading(false);
        return;
      }

      setUser(currentUser);
      setLoading(true);

      // onSnapshot reintenta solo y se actualiza si el rol cambia
      unsubRole = onSnapshot(
        doc(db, "users", currentUser.uid),
        (snap) => {
          if (snap.exists()) {
            const r = snap.data().role;
            // Normaliza: "Admin " pasa a "admin"
            setRole(typeof r === "string" ? r.trim().toLowerCase() : null);
          } else {
            console.warn("No se encontró documento de usuario en Firestore.");
            setRole(null);
          }
          setLoading(false);
        },
        (error) => {
          console.error("Error al obtener el rol de Firestore:", error);
          setRole(null);
          setLoading(false);
        }
      );
    });

    return () => {
      unsubAuth();
      if (unsubRole) unsubRole();
    };
  }, []);

  return (
    <AuthContext.Provider value={{ user, role, logout, loading }}>
      {!loading && children}
    </AuthContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => useContext(AuthContext);