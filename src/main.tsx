import {setup,review} from "./Controls";
import Admin from "./Account";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App";

import {resolvePage} from "./route";

if (location.pathname === "/index.html") {
  history.replaceState(history.state, "", "/" + location.search + location.hash);
}
const page = resolvePage(location.pathname, location.hash);
const accountPage = page === "account";
document.title = accountPage ? "Log in | OMNEEL TECH" :
  page === "community" ? "Community | OMNEEL TECH" :
  page === "tour" ? "Explore OMNIX | OMNEEL TECH" : "OMNEEL TECH PRIVATE LIMITED | OMNIX";

async function start() {
  if (!accountPage || review) await setup();
  createRoot(document.getElementById("root")!).render(
    <StrictMode>
      {accountPage ? <Admin /> : <App page={page} />}
    </StrictMode>
  );
}
void start();
