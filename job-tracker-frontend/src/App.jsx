import { lazy, Suspense, useEffect, useState } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import toast from "react-hot-toast";
import Login from "./components/Login";
import { clearToken, getToken, saveToken, watchSession } from "./session";

const Dashboard = lazy(() => import("./components/Dashboard"));

function App() {
  const [token, setToken] = useState(getToken);

  useEffect(
    () =>
      watchSession({
        onChange: () => setToken(getToken()),
        onEnded: () => {
          setToken(null);
          toast.error("Your session has ended. Log in again.");
        },
      }),
    [],
  );

  const signIn = (newToken) => {
    saveToken(newToken);
    setToken(newToken);
  };

  const signOut = () => {
    clearToken();
    setToken(null);
  };

  return (
    <Routes>
      <Route path="/" element={token ? <Navigate to="/dashboard" replace /> : <Login onSignIn={signIn} />} />
      <Route
        path="/dashboard"
        element={
          token ? (
            <Suspense fallback={<p role="status" className="p-8">Loading applications…</p>}>
              {/* The key drops one account's applications when another signs in from a second tab. */}
              <Dashboard key={token} onSignOut={signOut} />
            </Suspense>
          ) : (
            <Navigate to="/" replace />
          )
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
