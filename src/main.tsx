import {setup} from "./Controls";
import Admin from "./Account";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App";

setup().then(()=>createRoot(document.getElementById("root")!).render(
  <StrictMode>
    {location.pathname.replace(/\/$/, "")==="/admin" || location.pathname.replace(/\/$/, "")==="/login" || location.hash==="#admin" ? <Admin /> : <App />}
  </StrictMode>
));
