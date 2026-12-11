import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { KeyMetrics } from './components/KeyMetrics';
import { ClientDetail } from './pages/ClientDetail';
import { Dashboard } from './pages/Dashboard';
import { StoreProvider } from './store';

const LOGO_URL = 'https://cdn.magicpatterns.com/uploads/oRFHntu9QHZNkPzpEjWU8i/image.png';

export default function App() {
  return (
    <StoreProvider>
      <BrowserRouter>
        <div className="min-h-screen bg-[#F9F6F0] font-sans">
          <KeyMetrics />

          <main className="md:ml-[280px] lg:ml-[300px] p-4 md:p-6 lg:p-8 pb-20">
            <div className="max-w-[1100px] mx-auto">
              <Routes>
                <Route path="/" element={<Dashboard />} />
                <Route path="/user/:id" element={<ClientDetail />} />
              </Routes>
            </div>
          </main>

          <footer className="fixed bottom-0 left-0 z-50 p-4">
            <div className="flex items-center">
              <a
                href="https://www.eloquentai.co/"
                target="_blank"
                rel="noopener noreferrer"
                className="transition-opacity hover:opacity-70"
              >
                <img src={LOGO_URL} alt="Eloquent AI" className="h-8 object-contain" />
              </a>
            </div>
          </footer>
        </div>
      </BrowserRouter>
    </StoreProvider>
  );
}
