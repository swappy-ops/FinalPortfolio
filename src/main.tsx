import React from "react";
import ReactDOM from "react-dom/client";
import Shell from "./Shell";

/* One SPA, five perspectives. Style order matters: each mode's own
   stylesheet first, the shared mode chrome last (it reconciles
   body-level conflicts via body[data-mode]). */
import "./rpg/rpg.css";
import "./site/site.css";
import "./theme.css";
import "./universe/universe.css";
import "./notes/notes.css";
import "./mode/mode.css";

/* The Shell derives the mode from the URL:
   / (alias /universe) — THE UNIVERSE (the wide perspective; default entry)
   /biodata (alias /portfolio) and /work/*, /about, … — the Biodata portfolio
   /map, /board    — the explorable board, embedded (the information structure)
   /rpg/*          — the RPG character screen (character sheet at /rpg)
   /notes          (field notes: single-file blog, embedded full viewport) */

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <Shell />
  </React.StrictMode>,
);
