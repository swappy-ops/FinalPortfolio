import React from "react";
import ReactDOM from "react-dom/client";
import Shell from "./Shell";

/* One SPA, four perspectives. Style order matters: each mode's own
   stylesheet first, the shared mode chrome last (it reconciles
   body-level conflicts via body[data-mode]). */
import "./rpg/rpg.css";
import "./site/site.css";
import "./theme.css";
import "./universe/universe.css";
import "./mode/mode.css";

/* The Shell derives the mode from the URL:
   / (alias /portfolio) and /work/*, /about, … — the editorial portfolio
                     (the default entry point)
   /universe       — THE UNIVERSE (the wide perspective)
   /map, /board    — the explorable board, embedded (the information structure)
   /rpg/*          — the RPG character screen (character sheet at /rpg) */

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <Shell />
  </React.StrictMode>,
);
