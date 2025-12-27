import { useState, useEffect } from 'react';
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
  const { t, language, setLanguage } = useLanguage();

  const [searchTerm, setSearchTerm] = useState('');
  const [showGrounded, setShowGrounded] = useState(true);
  const [showAirborne, setShowAirborne] = useState(true);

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
    // Keep loading true only on initial load to avoid UI flicker
    // Or handle a separate refreshing state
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

      // Optional: Cleanup old flights from history to save memory?
      // For now, let's keep it simple.
      return newHistory;
    });

    setLoading(false);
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
        <h1>{t('appTitle')}</h1>
        <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: '20px' }}>
          <span style={{ fontSize: '0.8rem', opacity: 0.7 }}>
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
        <aside className="sidebar">
          <div style={{ padding: '0', borderBottom: '1px solid var(--glass-border)' }}>
            <div style={{ padding: '20px 20px 0 20px' }}>
              <h3 style={{ color: 'var(--text-color)' }}>{t('flights')}</h3>
              {loading && <div style={{ fontSize: '0.8rem', color: 'var(--accent-color)', marginTop: '5px' }}>{t('loading')}</div>}
            </div>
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
          <MapComponent
            flights={filteredFlights}
            flightHistory={flightHistory}
            selectedFlight={selectedFlight}
            onSelectFlight={handleSelectFlight}
          />
          <FlightDetail
            flight={selectedFlight}
            onClose={() => setSelectedFlight(null)}
          />
        </div>
      </main>
    </div>
  )
}

export default App
