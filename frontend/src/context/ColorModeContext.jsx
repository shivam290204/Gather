import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { CssBaseline, ThemeProvider, createTheme } from "@mui/material";

const ColorModeContext = createContext(null);
const STORAGE_KEY = "gather-color-mode";

export function ColorModeProvider({ children }) {
  const [mode, setMode] = useState(() => (
    localStorage.getItem(STORAGE_KEY) === "dark" ? "dark" : "light"
  ));

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, mode);
    document.documentElement.dataset.colorMode = mode;
  }, [mode]);

  function toggleMode() {
    setMode((current) => current === "light" ? "dark" : "light");
  }

  const theme = useMemo(() => createTheme({
    palette: {
      mode,
      primary: { main: "#6857d9", dark: "#5142bd" },
      background: mode === "dark"
        ? { default: "#11131a", paper: "#1b1e28" }
        : { default: "#f6f7fb", paper: "#ffffff" },
      text: mode === "dark"
        ? { primary: "#f2f1f8", secondary: "#b1b1c2" }
        : { primary: "#22243a", secondary: "#77798d" },
    },
    typography: {
      fontFamily: '"Inter", "Segoe UI", sans-serif',
      button: { textTransform: "none", fontWeight: 650 },
    },
    shape: { borderRadius: 16 },
  }), [mode]);

  const value = useMemo(() => ({ mode, toggleMode }), [mode]);

  return (
    <ColorModeContext.Provider value={value}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        {children}
      </ThemeProvider>
    </ColorModeContext.Provider>
  );
}

export function useColorMode() {
  const context = useContext(ColorModeContext);
  if (!context) {
    throw new Error("useColorMode must be used within ColorModeProvider.");
  }
  return context;
}
