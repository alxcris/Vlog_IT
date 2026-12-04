import { useState } from "react";
import "./Login.css";

function LoginPage() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    return (
        <div className="auth-page">
        <img src={turtleImg} alt="" className="background-turtle" />
        </div>
    )
}