import { useEffect, useState } from "react";
import { Link, Routes, Route, useLocation } from "react-router-dom";
import Navbar from "./components/Navbar";
import ProtectedRoute from "./components/ProtectedRoute";
import { useAuth } from "./context/AuthContext";
import { useReports } from "./context/ReportContext";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import ReportItem from "./pages/ReportItem";
import MyReports from "./pages/MyReports";
import ItemDetails from "./pages/ItemDetails";
import Profile from "./pages/Profile";

function App() {
  const { pathname } = useLocation();
  const { storageError: accountError } = useAuth();
  const { storageError: reportError } = useReports();
  const [dark, setDark] = useState(() => {
    try {
      return localStorage.getItem("traceit-theme") === "dark";
    } catch {
      return false;
    }
  });

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  useEffect(() => {
    document.documentElement.dataset.theme = dark ? "dark" : "light";
    try {
      localStorage.setItem("traceit-theme", dark ? "dark" : "light");
    } catch {
      /* optional preference */
    }
  }, [dark]);

  return (
    <>
      <a className="skip-link" href="#main" onClick={(event) => { event.preventDefault(); document.getElementById("main")?.focus(); }}>
        Skip to content
      </a>
      <Navbar dark={dark} toggleTheme={() => setDark((value) => !value)} />
      {(accountError || reportError) && (
        <p className="notice shell" role="alert">
          Browser storage is full or disabled. Changes may be lost on refresh.
        </p>
      )}
      <main id="main" tabIndex={-1} className="app-main" key={pathname}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/items/:id" element={<ItemDetails />} />
          <Route
            path="/report"
            element={
              <ProtectedRoute>
                <ReportItem />
              </ProtectedRoute>
            }
          />
          <Route
            path="/my-reports"
            element={
              <ProtectedRoute>
                <MyReports />
              </ProtectedRoute>
            }
          />
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <Profile />
              </ProtectedRoute>
            }
          />
          <Route
            path="*"
            element={
              <div className="shell empty-state">
                <h1>Page not found</h1>
                <p>Let's get you back to the community.</p>
                <Link className="button" to="/">
                  Discover items
                </Link>
              </div>
            }
          />
        </Routes>
      </main>
      <footer className="shell footer">
        <Link to="/" className="wordmark">
          trace<span>it.</span>
        </Link>
        <span>Made for communities. Built for reunions.</span>
        <span>Demo data · React learning project</span>
      </footer>
    </>
  );
}

export default App;
