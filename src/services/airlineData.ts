export const airlines: Record<string, string> = {
    'CSA': 'Czech Airlines',
    'TVS': 'Smartwings',
    'DLH': 'Lufthansa',
    'BAW': 'British Airways',
    'AFR': 'Air France',
    'KLM': 'KLM Royal Dutch Airlines',
    'RYR': 'Ryanair',
    'EZY': 'easyJet',
    'WZZ': 'Wizz Air',
    'AUST': 'Austrian Airlines',
    'SWR': 'Swiss International Air Lines',
    'SAS': 'SAS',
    'FIN': 'Finnair',
    'IBE': 'Iberia',
    'AZA': 'Alitalia',
    'UAE': 'Emirates',
    'QTR': 'Qatar Airways',
    'THY': 'Turkish Airlines',
    'AAL': 'American Airlines',
    'UAL': 'United Airlines',
    'DAL': 'Delta Air Lines',
    'UPS': 'UPS Airlines',
    'FDX': 'FedEx Express',
    'GEC': 'Lufthansa Cargo',
    'BCS': 'DHL Air',
};

export const getAirlineFromCallsign = (callsign: string): string => {
    const cleanCallsign = callsign.trim().toUpperCase();
    // Standard ICAO callsigns start with 3 letters
    const prefix = cleanCallsign.substring(0, 3);
    return airlines[prefix] || 'Unknown Airline';
};

// Simple Aircraft type mapping (simplified for this demo)
// In reality this needs a huge DB or API lookup by ICAO24 hex
export const getAircraftType = (_icao24: string): string => {
    return 'Unknown Aircraft';
};
