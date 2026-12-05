import "./Login.css";
import InputFunction from "./inputLogin/inputLogin.jsx";
import lockImage from "../assets/SignIn/lock.png";
import mailImage from "../assets/SignIn/mail.png";
import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";

export default function LoginPage({ setIsLogged }) {
  const [rememberMail, setRememberMail] = useState("");
  const [Password, setPassword] = useState("");
  const navigate = useNavigate();

  const server = "http://localhost:6969";

  async function handleLogin(email, parola) {
    try {
      const response = await fetch(server + "/login", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email, password: parola }),
      });

      const data = await response.json();

      if (response.ok) {
        localStorage.setItem("token", data.token);
        localStorage.setItem("user", JSON.stringify(data.user));
        if (setIsLogged) setIsLogged(true);
        navigate("/profile");
      } else {
        alert(data.message || "Email sau parola gresita!");
      }
    } catch (e) {
      alert("Nu s-a putut conecta la server!");
    }
  }

  return (
    <div className="bg-login">
      <div className="login-container">
        <div className="titleLogin-wrapper">
          <p>
            Bine ai revenit <br />
            influencer IT!
          </p>
        </div>

        <div className="inputsLogin-wrapper">
          <InputFunction
            text={"E-mail"}
            image={mailImage}
            setThing={setRememberMail}
          />
          <InputFunction
            type="password"
            text={"Password"}
            image={lockImage}
            setThing={setPassword}
          />
        </div>

        <div className="bottomLogin-wrapper">
          <div className="buttonLogin-wrapper">
            <button
              onClick={() => {
                if (!rememberMail || !Password) {
                  alert("Completeaza email-ul si parola!");
                  return;
                }
                handleLogin(rememberMail, Password);
              }}
            >
              Log in
            </button>
          </div>

          <div className="linksLogin-wrapper">
            <Link to="/forgot-password" className="forgot-link">
              Forgot password
            </Link>
            <p className="signup-prompt">
              No account? Press here to{" "}
              <Link to="/register" className="signup-link">
                sign up
              </Link>
              .
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}