import { BrowserRouter as Router, Routes, Route, Link, Navigate, useLocation } from 'react-router-dom';
import SoulDashboard from './components/SoulDashboard';
import IssuerDashboard from './components/IssuerDashboard';
import VerifierPage from './components/VerifierPage';

const Navigation = () => {
  const location = useLocation();

  if (location.pathname.startsWith('/verifier')) return null;

  return (
    <nav className="absolute top-4 left-1/2 -translate-x-1/2 sm:top-8 z-50 flex gap-2 bg-white/5 backdrop-blur-md border border-white/10 p-1.5 rounded-2xl shadow-lg">
      <Link 
        to="/user"
        className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${location.pathname === '/user' || location.pathname === '/' ? 'bg-blue-500/20 text-blue-100 shadow-sm' : 'bg-transparent text-neutral-400 hover:text-white hover:bg-white/5'}`}
      >
        User
      </Link>
      <Link 
        to="/issuer"
        className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${location.pathname === '/issuer' ? 'bg-purple-500/20 text-purple-100 shadow-sm' : 'bg-transparent text-neutral-400 hover:text-white hover:bg-white/5'}`}
      >
        Issuer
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
          <Route path="/" element={<Navigate to="/user" replace />} />
          <Route path="/user" element={<SoulDashboard />} />
          <Route path="/issuer" element={<IssuerDashboard />} />
          <Route path="/verifier/:certificateId" element={<VerifierPage />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
