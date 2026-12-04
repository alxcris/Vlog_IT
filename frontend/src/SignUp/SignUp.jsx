import "./SignUp.css";
import InputFunction from "./input/input.jsx";
import nameImage from "../assets/SignIn/IconitaOM.png";
import phoneImage from "../assets/SignIn/phone.png";
import lockImage from "../assets/SignIn/lock.png";
import mailImage from "../assets/SignIn/mail.png";
import background from "../assets/SignIn/bg.png";
import { useState } from "react";

export default function SignUpPage() {
  const [rememberName, setRememberName] = useState("");
  const [rememberPhone, setRememberPhone] = useState("");
  const [rememberMail, setRememberMail] = useState("");
  const [Password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const server = "http://localhost:6969";

  async function handlesignUp(nume, telefon, email, parola) {
    const requestBody = {
      name: nume,
      email: email,
      telefon: telefon,
      parola: parola
    };

    const response = await fetch(server + "/user-post", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(requestBody),
    });

    console.log(response);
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
            type="Password"
            text={"Password"}
            image={lockImage}
            setThing={setPassword}
          />
          <InputFunction
            type="Password"
            text={"Confirm Password"}
            image={lockImage}
            setThing={setConfirmPassword}
          />
        </div>
      
        <div className="button-wrapper">
          <button
            onClick={() => {
              if (Password != confirmPassword) {
                alert("Password Si ConfirmPassword Nu Coincid!");
                return;
              }
              handlesignUp(rememberName, rememberPhone, rememberMail, Password);
              console.log(rememberName, rememberPhone, rememberMail, Password);
            }}
          >
            Sign Up
          </button>
        </div>
      </div>
    </div>
  );
}