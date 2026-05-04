import { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { ProjectGallery } from './components/ProjectGallery';
import { BookingModal } from './components/BookingModal';
import { Login } from './pages/Login';
import { Dashboard } from './pages/Dashboard';
import { authApi } from './api/auth';

type View = 'home' | 'login' | 'dashboard';

function App() {
  const [currentView, setCurrentView] = useState<View>('home');
  const [isBookingOpen, setIsBookingOpen] = useState(false);
  const [selectedProjectId, setSelectedProjectId] = useState<string | undefined>();

  // Check auth status on mount
  useEffect(() => {
    if (authApi.isAuthenticated()) {
      // Only auto-redirect if we're on the login view
      if (window.location.pathname === '/admin') {
        setCurrentView('dashboard');
      }
    }
  }, []);

  // Handle URL routing
  useEffect(() => {
    const path = window.location.pathname;
    if (path === '/admin') {
      if (authApi.isAuthenticated()) {
        setCurrentView('dashboard');
      } else {
        setCurrentView('login');
      }
    }
  }, []);

  const openBooking = (projectId?: string) => {
    setSelectedProjectId(projectId);
    setIsBookingOpen(true);
  };

  const closeBooking = () => {
    setIsBookingOpen(false);
    setTimeout(() => setSelectedProjectId(undefined), 300);
  };

  const handleLoginSuccess = () => {
    setCurrentView('dashboard');
    window.history.pushState({}, '', '/admin');
  };

  const handleLogout = () => {
    setCurrentView('home');
    window.history.pushState({}, '', '/');
  };

  // Render different views
  if (currentView === 'login') {
    return <Login onLoginSuccess={handleLoginSuccess} />;
  }

  if (currentView === 'dashboard') {
    return <Dashboard onLogout={handleLogout} />;
  }

  // Default: Home view
  return (
    <div className="min-h-screen bg-dark-900">
      <Navbar onOpenBooking={() => openBooking()} />

      <main>
        <div id="inicio">
          <HeroSection onOpenBooking={() => openBooking()} />
        </div>

        <ProjectGallery onBookProject={(projectId) => openBooking(projectId)} />

        {/* Footer */}
        <footer className="bg-dark-800 border-t border-dark-600 py-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
              <div className="md:col-span-2">
                <h3 className="font-display text-2xl font-bold text-white mb-4">
                  Luxe
                  <span className="text-red-500">Build</span>
                </h3>
                <p className="text-gray-400 max-w-md">
                  Transformando el panorama inmobiliario con proyectos que combinan
                  arquitectura vanguardista, ubicaciones privilegiadas y acabados de lujo.
                </p>
              </div>

              <div>
                <h4 className="text-white font-semibold mb-4">Proyectos</h4>
                <ul className="space-y-2">
                  {['Residencial', 'Comercial', 'Preventa', 'Entrega inmediata'].map((item) => (
                    <li key={item}>
                      <a href="#proyectos" className="text-gray-400 hover:text-red-400 transition-colors">
                        {item}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h4 className="text-white font-semibold mb-4">Contacto</h4>
                <ul className="space-y-2 text-gray-400">
                  <li>+52 123 456 7890</li>
                  <li>info@luxebuild.com</li>
                  <li>Ciudad de México, México</li>
                </ul>
              </div>
            </div>

            <div className="border-t border-dark-600 pt-8 flex flex-col sm:flex-row justify-between items-center gap-4">
              <p className="text-gray-500 text-sm">
                © {new Date().getFullYear()} LuxeBuild. Todos los derechos reservados.
              </p>
              <div className="flex gap-6">
                <a href="/admin" className="text-gray-500 hover:text-white text-sm transition-colors">
                  Acceso Admin
                </a>
                {['Términos', 'Privacidad', 'Cookies'].map((item) => (
                  <a key={item} href="#" className="text-gray-500 hover:text-white text-sm transition-colors">
                    {item}
                  </a>
                ))}
              </div>
            </div>
          </div>
        </footer>
      </main>

      <BookingModal
        isOpen={isBookingOpen}
        onClose={closeBooking}
        preselectedProjectId={selectedProjectId}
      />
    </div>
  );
}

export default App;
