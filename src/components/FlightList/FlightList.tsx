import React from 'react';
import type { Flight } from '../../types';
import { useLanguage } from '../../contexts/LanguageContext';
import './FlightList.css';

interface FlightListProps {
    flights: Flight[];
    onSelectFlight: (flight: Flight) => void;
}

export const FlightList: React.FC<FlightListProps> = ({ flights, onSelectFlight }) => {
    const { t } = useLanguage();
    return (
        <div className="flight-list">
            {flights.length === 0 ? (
                <div className="empty-state">{t('noFlights')}</div>
            ) : (
                flights.map(flight => (
                    <div key={flight.icao24} className="flight-item" onClick={() => onSelectFlight(flight)}>
                        <div className="flight-callsign">{flight.callsign || 'N/A'}</div>
                        <div className="flight-country">{flight.originCountry}</div>
                    </div>
                ))
            )}
        </div>
    );
};
