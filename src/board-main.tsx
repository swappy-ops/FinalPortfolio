import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import "./board/board.css";

function render() {
  ReactDOM.createRoot(document.getElementById("root")!).render(
    <React.StrictMode>
      <App />
    </React.StrictMode>,
  );
}

// The archive board keeps its original two themes. ?theme=base loads the paper map.
const baseOnly = new URLSearchParams(window.location.search).get("theme") === "base";
(baseOnly ? import("./styles.css") : import("./theme.css")).then(render);
