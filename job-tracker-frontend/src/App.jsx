import { Routes, Route, Navigate } from "react-router-dom";
import { lazy, Suspense, useState, useEffect } from "react";
import Login from "./components/Login";

const Dashboard = lazy(() => import("./components/Dashboard"));

function App() {
  const [token, setToken] = useState(localStorage.getItem("token"));

  useEffect(() => {
    const checkToken = () => {
      setToken(localStorage.getItem("token"));
    };

    window.addEventListener("storage", checkToken);

    return () => window.removeEventListener("storage", checkToken);
  }, []);

  return (
    <Routes>
      <Route
        path="/"
        element={<Login setToken={setToken} />}
      />

      <Route
        path="/dashboard"
        element={token ? (
          <Suspense fallback={<p role="status" className="p-8">Loading applications…</p>}>
            <Dashboard />
          </Suspense>
        ) : <Navigate to="/" replace />}
      />
      <Route path="*" element={<Navigate to={token ? "/dashboard" : "/"} replace />} />
    </Routes>
  );
}

export default App;
