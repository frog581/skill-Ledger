import { BrowserRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom';
import SoulDashboard from './components/SoulDashboard';
import IssuerDashboard from './components/IssuerDashboard';
import VerifierPage from './components/VerifierPage';

// A simple Navbar component that hides itself on the public verifier page
const Navigation = () => {
  const location = useLocation();
  
  // Don't show the nav if we are on the public verifier page
  if (location.pathname.startsWith('/verifier')) return null;

  return (
    <nav className="absolute top-4 left-1/2 -translate-x-1/2 sm:top-8 z-50 flex gap-2 bg-white/5 backdrop-blur-md border border-white/10 p-1.5 rounded-full shadow-lg">
      <Link 
        to="/"
        className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${location.pathname === '/' ? 'bg-white/20 text-white shadow-sm' : 'bg-transparent text-neutral-400 hover:text-white hover:bg-white/5'}`}
      >
        Dashboard
      </Link>
      <Link 
        to="/issuer"
        className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${location.pathname === '/issuer' ? 'bg-white/20 text-white shadow-sm' : 'bg-transparent text-neutral-400 hover:text-white hover:bg-white/5'}`}
      >
        Issuer Portal
      </Link>
    </nav>
  );
};

function App() {
  return (
    <Router>
      <div className="relative bg-neutral-950 min-h-screen">
        <Navigation />
        <Routes>
          <Route path="/" element={<SoulDashboard />} />
          <Route path="/issuer" element={<IssuerDashboard />} />
          <Route path="/verifier/:address" element={<VerifierPage />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
