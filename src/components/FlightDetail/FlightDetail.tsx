import React from 'react';
import type { Flight } from '../../types';
import { Plane, Navigation, Globe, Gauge, Database, Building } from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';
import { getAirlineFromCallsign } from '../../services/airlineData';
import './FlightDetail.css';

interface FlightDetailProps {
    flight: Flight | null;
    onClose: () => void;
}

export const FlightDetail: React.FC<FlightDetailProps> = ({ flight, onClose }) => {
    const { t } = useLanguage();
    if (!flight) return null;

    return (
        <div className="flight-detail-overlay">
            <div className="flight-detail-card">
                <button className="close-btn" onClick={onClose}>&times;</button>

                <div className="detail-header">
                    <div className="detail-icon">
                        <Plane size={32} />
                    </div>
                    <div className="detail-title">
                        <h2>{flight.callsign || t('unknownFlight')}</h2>
                        <span className="icao-code">{flight.icao24}</span>
                    </div>
                </div>

                <div className="detail-grid">
                    <div className="detail-item full-width">
                        <Building size={16} />
                        <span className="label">{t('airline')}</span>
                        <span className="value">{getAirlineFromCallsign(flight.callsign || '')}</span>
                    </div>

                    <div className="detail-item">
                        <Globe size={16} />
                        <span className="label">{t('country')}</span>
                        <span className="value">{flight.originCountry}</span>
                    </div>

                    <div className="detail-item">
                        <Navigation size={16} />
                        <span className="label">{t('altitude')}</span>
                        <span className="value">{flight.baroAltitude ? `${Math.round(flight.baroAltitude)} m` : 'N/A'}</span>
                    </div>

                    <div className="detail-item">
                        <Gauge size={16} />
                        <span className="label">{t('speed')}</span>
                        <span className="value">{flight.velocity ? `${Math.round(flight.velocity * 3.6)} km/h` : 'N/A'}</span>
                    </div>

                    <div className="detail-item">
                        <Database size={16} />
                        <span className="label">{t('category')}</span>
                        <span className="value">{flight.onGround ? t('onGround') : t('airborne')}</span>
                    </div>
                </div>
            </div>
        </div>
    );
};
