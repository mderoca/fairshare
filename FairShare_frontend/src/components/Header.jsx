import { Link, useLocation } from 'react-router-dom';
import logo from '../images/logo.jpeg';

export default function Header() {
  const location = useLocation();

  const isActive = (path) => location.pathname === path;

  return (
    <header className="bg-[#191919] py-3 shadow-sm">
      <div className="max-w-6xl mx-auto px-4 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-3">
          <img src={logo} alt="FairShare logo" className="w-10 h-10 rounded" />
          <span className="text-2xl font-bold text-white">FairShare</span>
        </Link>

        <nav className="flex items-center gap-6">
          <Link
            to="/"
            className={`text-sm font-medium transition-colors ${
              isActive('/') ? 'text-white' : 'text-gray-400 hover:text-white'
            }`}
          >
            Compare
          </Link>
          <Link
            to="/explore"
            className={`text-sm font-medium transition-colors ${
              isActive('/explore') ? 'text-white' : 'text-gray-400 hover:text-white'
            }`}
          >
            Explore Data
          </Link>
        </nav>
      </div>
    </header>
  );
}
