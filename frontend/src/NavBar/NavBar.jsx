import { useState, useEffect } from "react";
import { NavLink, useNavigate, useLocation } from "react-router-dom";
import "./NavBar.css";
import logo from "../assets/SignIn/logo.png";
import vlog from "../assets/SignIn/vlog.png";

export default function Navbar({ isLogged, setIsLogged }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [loggedIn, setLoggedIn] = useState(Boolean(localStorage.getItem("token")));
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const hasToken = Boolean(localStorage.getItem("token"));
    setLoggedIn(hasToken);
  }, [location, isLogged]);

  const closeMenu = () => {
    setMenuOpen(false);
  };

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setLoggedIn(false);

    if (setIsLogged) {
      setIsLogged(false);
    }

    closeMenu();
    navigate("/");
  };

  let miniMeniu;

  if (menuOpen) {
    miniMeniu = "authentification-navbar open";
  } else {
    miniMeniu = "authentification-navbar";
  }

  let textLinkVlogs;

  if (loggedIn) {
    textLinkVlogs = "Vlogs";
  } else {
    textLinkVlogs = "Search";
  }

  let butoaneAutentificare;

  if (loggedIn) {
    butoaneAutentificare = (
      <>
        <NavLink to="/profile" className="nav-item" onClick={closeMenu}>
          Profile
        </NavLink>
        <p onClick={logout} className="nav-item" style={{ cursor: "pointer" }}>
          Logout
        </p>
      </>
    );
  } else {
    butoaneAutentificare = (
      <>
        <NavLink to="/login" className="nav-item" onClick={closeMenu}>
          Login
        </NavLink>
        <NavLink to="/register" className="nav-item" onClick={closeMenu}>
          Register
        </NavLink>
      </>
    );
  }

  return (
    <div className="navbar-wrapper">
      <div
        className="logo-navbar"
        onClick={() => navigate("/")}
        style={{ cursor: "pointer" }}
      >
        <img src={vlog} alt="Vlog" />
        <img src={logo} alt="IT" />
      </div>

      <div className="mini-menu" onClick={() => setMenuOpen(!menuOpen)}>
        <span></span>
        <span></span>
        <span></span>
      </div>

      <div className={miniMeniu}>
        <NavLink to="/vlogs" className="nav-item" onClick={closeMenu}>
          {textLinkVlogs}
        </NavLink>
        {butoaneAutentificare}
      </div>
    </div>
  );
}