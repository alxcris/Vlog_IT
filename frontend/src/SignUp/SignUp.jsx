import "./SignUp.css";
import InputFunction from "./input/input.jsx";
import nameImage from "../assets/SignIn/IconitaOM.png";
import phoneImage from "../assets/SignIn/phone.png";
import lockImage from "../assets/SignIn/lock.png";
import mailImage from "../assets/SignIn/mail.png";
import { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function SignUpPage() {
  const [rememberName, setRememberName] = useState("");
  const [rememberPhone, setRememberPhone] = useState("");
  const [rememberMail, setRememberMail] = useState("");
  const [Password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const navigate = useNavigate();

  const server = "http://localhost:6969";

  async function handlesignUp(nume, telefon, email, parola) {
    try {
      const requestBody = {
        fullName: nume,
        telephone: telefon,
        email: email,
        password: parola,
      };

      const response = await fetch(server + "/register", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(requestBody),
      });

      const data = await response.json();

      if (response.ok) {
        alert("Cont creat cu succes! Te poti loga acum.");
        navigate("/login");
      } else {
        alert(data.message || "Eroare la inregistrare!");
      }
    } catch (e) {
      alert("Nu s-a putut conecta la server!");
    }
  }

  return (
    <div className="bg-signup">
      <div className="signup-container">
        <div className="title-wrapper">
          <p>Pregatit sa devii influencer IT?</p>
        </div>
        <div className="inputs-wrapper">
          <InputFunction
            text={"Full Name"}
            image={nameImage}
            setThing={setRememberName}
          />
          <InputFunction
            text={"Telephone"}
            image={phoneImage}
            setThing={setRememberPhone}
          />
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
          <InputFunction
            type="password"
            text={"Confirm Password"}
            image={lockImage}
            setThing={setConfirmPassword}
          />
        </div>

        <div className="button-wrapper">
          <button
            onClick={() => {
              if (!rememberName || !rememberPhone || !rememberMail || !Password) {
                alert("Completeaza toate campurile!");
                return;
              }
              if (Password !== confirmPassword) {
                alert("Parolele nu coincid!");
                return;
              }
              handlesignUp(rememberName, rememberPhone, rememberMail, Password);
            }}
          >
            Sign Up
          </button>
        </div>
      </div>
    </div>
  );
}