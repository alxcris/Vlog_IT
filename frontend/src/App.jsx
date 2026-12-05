import { useState } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import './App.css';
import Navbar from './NavBar/NavBar.jsx';
import SignUpPage from './SignUp/SignUp.jsx';
import Nelogat from './Nelogat/Nelogat.jsx';
import LogInPage from './Login/Login.jsx';
import Profile from './Profile/Profile.jsx';
import Vlogs from './Vlogs/Vlogs.jsx';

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
            <Route path="/login" element={<LogInPage setIsLogged={setIsLogged} />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/vlogs" element={<Vlogs />} />
          </Routes>
        </div>
      </div>
    </BrowserRouter>
  );
}

export default App;