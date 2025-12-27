import { useState, useEffect } from 'react';
import { Menu, X, AlertTriangle } from 'lucide-react';
import './styles/dashboard.css';
import { MapComponent } from './components/Map/Map';
import { FlightList } from './components/FlightList/FlightList';
import { FlightDetail } from './components/FlightDetail/FlightDetail';
import type { Flight } from './types';
import { fetchFlights } from './services/api';
import { useLanguage } from './contexts/LanguageContext';
import { SearchBar } from './components/SearchBar/SearchBar';
import { getAirlineFromCallsign } from './services/airlineData';

function App() {
  const [flights, setFlights] = useState<Flight[]>([]);
  const [flightHistory, setFlightHistory] = useState<Record<string, [number, number][]>>({});
  const [selectedFlight, setSelectedFlight] = useState<Flight | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Persist sidebar state
  const [isSidebarOpen, setIsSidebarOpen] = useState(() => {
    const saved = localStorage.getItem('isSidebarOpen');
    return saved !== null ? JSON.parse(saved) : true;
  });

  const { t, language, setLanguage } = useLanguage();
  const [searchTerm, setSearchTerm] = useState('');
  const [showGrounded, setShowGrounded] = useState(true);
  const [showAirborne, setShowAirborne] = useState(true);

  useEffect(() => {
    localStorage.setItem('isSidebarOpen', JSON.stringify(isSidebarOpen));
  }, [isSidebarOpen]);

  // Filter flights logic
  const filteredFlights = flights.filter(flight => {
    // 1. Filter by status (ground/air)
    const matchesStatus = (showGrounded && flight.onGround) || (showAirborne && !flight.onGround);
    if (!matchesStatus) return false;

    // 2. Filter by search term
    if (!searchTerm) return true;

    const term = searchTerm.toLowerCase();
    const callsign = (flight.callsign || '').toLowerCase();
    const country = (flight.originCountry || '').toLowerCase();
    const icao = flight.icao24.toLowerCase();
    const airline = getAirlineFromCallsign(flight.callsign || '').toLowerCase();

    return callsign.includes(term) ||
      country.includes(term) ||
      icao.includes(term) ||
      airline.includes(term);
  });

  const toggleLanguage = () => {
    setLanguage(language === 'cs' ? 'en' : 'cs');
  };

  const loadFlights = async () => {
    try {
      setError(null);
      // Keep loading true only on initial load to avoid UI flicker
      // only if we don't have flights yet
      if (flights.length === 0) setLoading(true);

      const data = await fetchFlights();
      setFlights(data);

      // Update history
      setFlightHistory(prev => {
        const newHistory = { ...prev };
        data.forEach(flight => {
          if (flight.latitude && flight.longitude) {
            const pos: [number, number] = [flight.latitude, flight.longitude];
            if (!newHistory[flight.icao24]) {
              newHistory[flight.icao24] = [pos];
            } else {
              // Only add if position changed significantly to avoid noise
              const lastPos = newHistory[flight.icao24][newHistory[flight.icao24].length - 1];
              if (lastPos[0] !== pos[0] || lastPos[1] !== pos[1]) {
                newHistory[flight.icao24] = [...newHistory[flight.icao24], pos];
              }
            }
          }
        });
        return newHistory;
      });
      setLoading(false);
    } catch (err: any) {
      console.error("Load flights error:", err);
      setLoading(false);
      if (err.message === 'RATE_LIMIT') {
        setError('RATE_LIMIT');
      } else {
        setError('GENERIC_ERROR');
      }
    }
  };

  useEffect(() => {
    loadFlights();
    const interval = setInterval(loadFlights, 10000); // 10s poll
    return () => clearInterval(interval);
  }, []);

  const handleSelectFlight = (flight: Flight) => {
    setSelectedFlight(flight);
  };

  return (
    <div className="app-container">
      <header className="app-header">
        <button
          className="sidebar-toggle"
          onClick={() => setIsSidebarOpen(!isSidebarOpen)}
          style={{
            marginRight: '15px',
            background: 'transparent',
            border: 'none',
            color: 'var(--text-color)',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center'
          }}
        >
          {isSidebarOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
        <h1>{t('appTitle')}</h1>
        <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: '20px' }}>
          <span className="active-flights-count" style={{ fontSize: '0.8rem', opacity: 0.7 }}>
            {t('activeFlights')}: {filteredFlights.length} / {flights.length}
          </span>
          <button
            onClick={toggleLanguage}
            style={{
              background: 'rgba(255,255,255,0.1)',
              border: '1px solid rgba(255,255,255,0.2)',
              color: 'var(--text-color)',
              padding: '6px 12px',
              borderRadius: '6px',
              cursor: 'pointer',
              fontSize: '0.8rem',
              transition: 'background 0.2s'
            }}
          >
            {language.toUpperCase()}
          </button>
        </div>
      </header>
      <main className="app-content">
        <aside className={`sidebar ${!isSidebarOpen ? 'collapsed' : ''}`}>
          <div style={{ padding: '0', borderBottom: '1px solid var(--glass-border)' }}>
            <div style={{ padding: '15px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <h3 style={{ margin: 0, color: 'var(--text-color)', fontSize: '1.1rem' }}>{t('flights')}</h3>
              {loading && <span style={{ fontSize: '0.8rem', color: 'var(--accent-color)' }}>{t('loading')}</span>}
            </div>

            {error && (
              <div style={{
                margin: '0 20px 15px 20px',
                padding: '10px',
                background: 'rgba(239, 68, 68, 0.2)',
                border: '1px solid rgba(239, 68, 68, 0.3)',
                borderRadius: '8px',
                color: '#fca5a5',
                fontSize: '0.8rem'
              }}>
                {error === 'RATE_LIMIT'
                  ? (language === 'cs' ? 'Denní limit API vyčerpán (400 dotazů). Zkuste to zítra.' : 'Daily API limit reached (400 requests). Try again tomorrow.')
                  : (language === 'cs' ? 'Chyba při načítání dat z OpenSky.' : 'Error fetching OpenSky data.')}
              </div>
            )}

            <SearchBar
              searchTerm={searchTerm}
              onSearchChange={setSearchTerm}
              showGrounded={showGrounded}
              onToggleGrounded={setShowGrounded}
              showAirborne={showAirborne}
              onToggleAirborne={setShowAirborne}
            />
          </div>
          <FlightList flights={filteredFlights} onSelectFlight={handleSelectFlight} />
        </aside>
        <div className="map-container">
          {error && (
            <div style={{
              position: 'absolute',
              top: '20px',
              left: '50%',
              transform: 'translateX(-50%)',
              backgroundColor: 'rgba(220, 38, 38, 0.9)', // Red-600
              color: 'white',
              padding: '8px 16px',
              borderRadius: '20px',
              zIndex: 1000,
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
              fontSize: '0.85rem',
              fontWeight: 500,
              whiteSpace: 'nowrap'
            }}>
              <AlertTriangle size={16} />
              <span>
                {error === 'RATE_LIMIT'
                  ? (language === 'cs' ? 'Limit vyčerpán' : 'Limit Reached')
                  : (language === 'cs' ? 'Chyba dat' : 'Data Error')}
              </span>
            </div>
          )}
          <MapComponent
            flights={filteredFlights}
            flightHistory={flightHistory}
            selectedFlight={selectedFlight}
            onSelectFlight={handleSelectFlight}
            isSidebarOpen={isSidebarOpen}
          />
          <FlightDetail
            flight={selectedFlight}
            onClose={() => setSelectedFlight(null)}
          />
        </div>
      </main>
      <footer className="app-footer">
        <span>Version 1.10.0</span>
        <span>Created by <strong><a href="https://elvac.solutions/" target="_blank" rel="noopener noreferrer" style={{ color: 'inherit', textDecoration: 'none' }}>ELVAC SOLUTIONS</a></strong></span>
      </footer>
    </div>
  )
}

export default App
