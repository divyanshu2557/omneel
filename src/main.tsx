import {setup,review} from "./Controls";
import Admin from "./Account";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App";

const accountPage=location.pathname.replace(/\/$/, "")==="/admin" || location.pathname.replace(/\/$/, "")==="/login" || location.hash==="#admin"
;(accountPage&&!review?Promise.resolve():setup()).then(()=>createRoot(document.getElementById("root")!).render(
  <StrictMode>
    {accountPage ? <Admin /> : <App />}
  </StrictMode>
));
