import type { Flight, FlightStateArray } from '../types';

const BASE_URL = 'https://opensky-network.org/api';

// Bounding box for Czech Republic (approximate)
// lamin: 48.55, lomin: 12.09, lamax: 51.06, lomax: 18.86
const CZ_BOUNDS = {
    lamin: 48.55,
    lomin: 12.09,
    lamax: 51.06,
    lomax: 18.86,
};

export async function fetchFlights(): Promise<Flight[]> {
    try {
        const params = new URLSearchParams({
            lamin: CZ_BOUNDS.lamin.toString(),
            lomin: CZ_BOUNDS.lomin.toString(),
            lamax: CZ_BOUNDS.lamax.toString(),
            lomax: CZ_BOUNDS.lomax.toString(),
        });

        const response = await fetch(`${BASE_URL}/states/all?${params.toString()}`);

        if (!response.ok) {
            if (response.status === 429) {
                throw new Error('RATE_LIMIT');
            }
            throw new Error(`HTTP_ERROR_${response.status}`);
        }

        const data = await response.json();

        if (!data.states) {
            return [];
        }

        return (data.states as FlightStateArray[]).map(state => ({
            icao24: state[0],
            callsign: state[1].trim(),
            originCountry: state[2],
            timePosition: state[3],
            lastContact: state[4],
            longitude: state[5],
            latitude: state[6],
            baroAltitude: state[7],
            onGround: state[8],
            velocity: state[9],
            trueTrack: state[10],
            verticalRate: state[11],
            sensors: state[12],
            geoAltitude: state[13],
            squawk: state[14],
            spi: state[15],
            positionSource: state[16]
        }));

    } catch (error) {
        console.error('Failed to fetch flights:', error);
        throw error;
    }
}
