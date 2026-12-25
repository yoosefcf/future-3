import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App.jsx";
import "./index.css";
import { AuthProvider } from "./context/AuthContext.jsx"; // 👈 استدعاء الـ Provider

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <BrowserRouter>
      <AuthProvider>
        {" "}
        {/* 👈 تغليف التطبيق عشان الـ Auth يشتغل في كل مكان */}
        <App />
      </AuthProvider>
    </BrowserRouter>
  </React.StrictMode>,
);
