import { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import './App.css';
import Navbar from './NavBar/NavBar.jsx';
import SignUpPage from './SignUp/SignUp.jsx';
import Nelogat from './Nelogat/Nelogat.jsx';
//import LogInPage from './Login/Login.jsx'

function App() {
  const [isLogged, setIsLogged] = useState(false);

  return (
    <BrowserRouter>
      <div className="container">
        <Navbar isLogged={isLogged} setIsLogged={setIsLogged} />

        <div className="main-content">
          <Routes>
            <Route path="/" element={<Nelogat />} />
            <Route path="/register" element={<SignUpPage />} />
            <Route path="/login" element={<h2>Pagina de Login</h2>} />
            <Route path="/vlogs" element={<h2>Pagina de Search</h2>} />
          </Routes>
        </div>
      </div>
    </BrowserRouter>
  );
}

export default App;