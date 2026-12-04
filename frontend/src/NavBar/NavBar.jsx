import { useState } from "react";
import { NavLink } from "react-router-dom";
import "./NavBar.css";
import logo from "../assets/SignIn/logo.png";
import vlog from "../assets/SignIn/vlog.png";

export default function Navbar({ isLogged, setIsLogged }) {

    const [menuOpen, setMenuOpen] = useState(false);
    const closeMenu = () => {
        setMenuOpen(false);
    }

    const logout = () => {
        setIsLogged(false);
    };

    let butoaneAutentificare;
    let miniMeniu;

    if (menuOpen) {
        miniMeniu = "authentification-navbar open";
    } else {
        miniMeniu = "authentification-navbar";
    }

    if (isLogged) {
        butoaneAutentificare = (
          <>
            <NavLink to="/profile" classNanem="nav-item" onClick={closeMenu}> Profile </NavLink>
            <p onClick={logout} className="nav-item"> Logout </p>
          </>
        );
    } else {
        butoaneAutentificare = (
          <>
             <NavLink to="/login" className="nav-item" onClick={closeMenu}> Login </NavLink>
             <NavLink to="/register" className="nav-item" onClick={closeMenu}> Register </NavLink>
          </>
        )
    }

    return (
      <div className="navbar-wrapper">
          <div className="logo-navbar">
              <img src={vlog} alt="Vlog"></img>
              <img src={logo} alt="IT"></img>
          </div>

          <div className="mini-menu" onClick={() => setMenuOpen(!menuOpen)}>
            <span></span>
            <span></span>
            <span></span>
          </div>

          <div className={miniMeniu}>
            <NavLink to="/vlogs" className="nav-item" onClick={closeMenu}> Search </NavLink>
            {butoaneAutentificare}
          </div>
      </div>
    );
}
