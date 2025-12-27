export type Language = 'cs' | 'en';

export const translations = {
    cs: {
        appTitle: 'Sledování letů ČR',
        activeFlights: 'Aktivní lety',
        flights: 'Lety',
        loading: 'Načítání...',
        noFlights: 'Žádné lety nenalezeny',
        unknownFlight: 'Neznámý let',
        country: 'Země',
        altitude: 'Výška',
        speed: 'Rychlost',
        category: 'Kategorie',
        onGround: 'Na zemi',
        airborne: 'Ve vzduchu',
        mapPlaceholder: 'Mapa se načítá...',
        switchLanguage: 'English',
        searchPlaceholder: 'Hledat (číslo letu, země...)',
        airline: 'Aerolinka',
        filters: 'Filtry',
        showGrounded: 'Zobrazit na zemi',
        showAirborne: 'Zobrazit ve vzduchu'
    },
    en: {
        appTitle: 'Flight Tracker CZ',
        activeFlights: 'Active Flights',
        flights: 'Flights',
        loading: 'Loading...',
        noFlights: 'No flights found',
        unknownFlight: 'Unknown Flight',
        country: 'Country',
        altitude: 'Altitude',
        speed: 'Speed',
        category: 'Category',
        onGround: 'On Ground',
        airborne: 'Airborne',
        mapPlaceholder: 'Map loading...',
        switchLanguage: 'Čeština',
        searchPlaceholder: 'Search (callsign, country...)',
        airline: 'Airline',
        filters: 'Filters',
        showGrounded: 'Show Grounded',
        showAirborne: 'Show Airborne'
    }
};
