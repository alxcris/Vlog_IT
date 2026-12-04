import './Nelogat.css';
import background from '../assets/SignIn/homepage.png';
import logoIT from '../assets/SignIn/logoIT.png';
import frame from '../assets/SignIn/Group.png';
import FacebookIcon from '../assets/SignIn/fb.png'; 
import { FiInstagram, FiYoutube, FiTwitch } from 'react-icons/fi';

export default function Nelogat() {
  return (
    <div className="pagina-nelogat">
      <img src={background} className="background" />
      <img src={frame} className="cadru" />

      <div className="zona-logo">
        <img src={logoIT} alt="IT" className="logo-mare" />
        <h1>VLOGS</h1>
      </div>

      <div className="titlu">
        <p>
          Bine ai venit la platforma de vloguri a <br />
          departamentului de IT!
        </p>
      </div>

      <div className="social-media">
        <a href="https://www.instagram.com/lsacbucuresti/" target="_blank" rel="noopener noreferrer" aria-label="Instagram">
          <FiInstagram />
        </a>
        <a href="https://www.facebook.com/LsacBucuresti/" target="_blank" rel="noopener noreferrer" aria-label="Facebook">
          <img src={FacebookIcon} style={{ height: '1em', width: 'auto' }}/>
        </a>
        <a href="https://www.youtube.com/@LSACBucuresti" target="_blank" rel="noopener noreferrer" aria-label="YouTube">
          <FiYoutube />
        </a>
        <a href="https://www.twitch.tv/lsacbucuresti" target="_blank" rel="noopener noreferrer" aria-label="Twitch">
          <FiTwitch />
        </a>
      </div>
    </div>
  );
}