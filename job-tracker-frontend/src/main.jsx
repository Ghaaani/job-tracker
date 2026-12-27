import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import App from "./App";
import "./index.css";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <BrowserRouter>
      <Toaster
        position="bottom-center"
        toastOptions={{
          duration: 3500,
          style: { background: "#131c31", color: "#fff", borderRadius: "10px" },
          error: { duration: 6000 },
        }}
      />
      <App />
    </BrowserRouter>
  </React.StrictMode>,
);
