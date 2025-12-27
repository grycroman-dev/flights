import { MapContainer, TileLayer, Marker, Popup, Polyline } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import type { Flight } from '../../types';
import L from 'leaflet';
import { Plane } from 'lucide-react';
import { renderToStaticMarkup } from 'react-dom/server';

// Fix for default marker icons in React Leaflet
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

let DefaultIcon = L.icon({
    iconUrl: icon,
    shadowUrl: iconShadow,
    iconSize: [25, 41],
    iconAnchor: [12, 41]
});

L.Marker.prototype.options.icon = DefaultIcon;

interface MapComponentProps {
    flights: Flight[];
    flightHistory: Record<string, [number, number][]>;
    selectedFlight: Flight | null;
    onSelectFlight: (flight: Flight) => void;
    isSidebarOpen: boolean;
}

import { useMap } from 'react-leaflet';
import { useEffect } from 'react';

const MapUpdater: React.FC<{ selectedFlight: Flight | null; isSidebarOpen: boolean }> = ({ selectedFlight, isSidebarOpen }) => {
    const map = useMap();

    // Handle Resize when sidebar toggles
    useEffect(() => {
        const timeout = setTimeout(() => {
            map.invalidateSize();
        }, 300); // Match CSS transition duration
        return () => clearTimeout(timeout);
    }, [isSidebarOpen, map]);

    // Handle FlyTo
    useEffect(() => {
        if (selectedFlight && selectedFlight.latitude && selectedFlight.longitude) {

            map.flyTo([selectedFlight.latitude, selectedFlight.longitude], 10, {
                animate: true,
                duration: 1.5
            });
        }
    }, [selectedFlight, map]);

    return null;
}

const createPlaneIcon = (heading: number, isSelected: boolean) => {
    const color = isSelected ? '#ef4444' : '#3b82f6';
    const size = isSelected ? 32 : 24;

    // We render the Lucide icon to a string
    const iconMarkup = renderToStaticMarkup(
        <div style={{
            transform: `rotate(${heading}deg)`,
            color: color,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            filter: 'drop-shadow(0px 2px 4px rgba(0,0,0,0.5))'
        }}>
            <Plane size={size} fill={color} />
        </div>
    );

    return L.divIcon({
        html: iconMarkup,
        className: 'custom-plane-icon',
        iconSize: [size, size],
        iconAnchor: [size / 2, size / 2],
    });
};

export const MapComponent: React.FC<MapComponentProps> = ({ flights, flightHistory, selectedFlight, onSelectFlight, isSidebarOpen }) => {
    const czCenter: [number, number] = [49.8175, 15.4730]; // Center of CZ
    const defaultZoom = 7;

    return (
        <MapContainer
            center={czCenter}
            zoom={defaultZoom}
            style={{ width: '100%', height: '100%' }}
            className="map-container-leaflet"
        >
            <TileLayer
                url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
            />

            {flights.map(flight => {
                if (flight.latitude === null || flight.longitude === null) return null;

                const isSelected = selectedFlight?.icao24 === flight.icao24;

                return (
                    <Marker
                        key={flight.icao24}
                        position={[flight.latitude, flight.longitude]}
                        icon={createPlaneIcon(flight.trueTrack || 0, isSelected)}
                        eventHandlers={{
                            click: () => onSelectFlight(flight)
                        }}
                    >
                        <Popup>
                            <div className="custom-popup">
                                <strong>{flight.callsign || flight.icao24}</strong><br />
                                {flight.originCountry}<br />
                                Alt: {flight.baroAltitude ? Math.round(flight.baroAltitude) + 'm' : 'N/A'}<br />
                                Vel: {flight.velocity ? Math.round(flight.velocity * 3.6) + ' km/h' : 'N/A'}
                            </div>
                        </Popup>
                    </Marker>
                );
            })}

            {selectedFlight && flightHistory[selectedFlight.icao24] && (
                <Polyline
                    positions={flightHistory[selectedFlight.icao24]}
                    pathOptions={{ color: '#ef4444', weight: 4, opacity: 0.7, dashArray: '10, 10' }}
                />
            )}

            <MapUpdater selectedFlight={selectedFlight} isSidebarOpen={isSidebarOpen} />
        </MapContainer>
    );
};
