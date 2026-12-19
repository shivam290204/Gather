import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App.jsx";
import { AuthProvider } from "./context/AuthContext.jsx";
import { ColorModeProvider } from "./context/ColorModeContext.jsx";
import "./styles.css";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <ColorModeProvider><App /></ColorModeProvider>
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>,
);
