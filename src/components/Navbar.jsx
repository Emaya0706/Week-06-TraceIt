import { startTransition } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { Crosshair, Plus, Moon, Sun, SignOut, UserCircle } from "@phosphor-icons/react";
import { useAuth } from "../context/AuthContext";
import { useReports } from "../context/ReportContext";

function Navbar({ dark, toggleTheme }) {
  const { user, logout } = useAuth();
  const { reports } = useReports();
  const navigate = useNavigate();
  const pending = reports
    .filter((report) => report.ownerId === user?.id)
    .reduce(
      (total, report) => total + report.claims.filter((claim) => claim.status === "Pending").length,
      0,
    );

  function handleLogout() {
    startTransition(() => {
      logout();
      navigate("/login", { replace: true });
    });
  }

  return (
    <header className="header">
      <div className="shell nav-inner">
        <Link to="/" className="brand" aria-label="TraceIt home">
          <span className="brand-symbol">
            <Crosshair size={25} weight="bold" />
          </span>
          <span className="wordmark">
            trace<span>it.</span>
          </span>
        </Link>
        <nav className="nav-links" aria-label="Main navigation">
          <NavLink to="/" end>
            Discover
          </NavLink>
          <NavLink to="/my-reports">
            My reports {pending > 0 && <span className="counter">{pending}</span>}
          </NavLink>
          {user && <NavLink to="/profile">Profile</NavLink>}
        </nav>
        <div className="nav-actions">
          <button
            className="icon-button theme-button"
            onClick={toggleTheme}
            aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
            title="Change theme"
          >
            {dark ? <Sun size={22} /> : <Moon size={21} />}
          </button>
          {user ? (
            <div className="account-actions">
              <Link className="icon-button" to="/profile" aria-label={"Profile of " + user.name}>
                <UserCircle size={26} />
              </Link>
              <button
                className="icon-button"
                onClick={handleLogout}
                aria-label="Log out"
                title="Log out"
              >
                <SignOut size={22} />
              </button>
            </div>
          ) : (
            <Link className="login-link" to="/login">
              Log in
            </Link>
          )}
          <Link className="button primary nav-report" to="/report">
            <Plus size={19} weight="bold" /> Report item
          </Link>
        </div>
      </div>
    </header>
  );
}

export default Navbar;
