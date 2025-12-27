export interface Flight {
    icao24: string;
    callsign: string;
    originCountry: string;
    timePosition: number | null;
    lastContact: number;
    longitude: number | null;
    latitude: number | null;
    baroAltitude: number | null;
    onGround: boolean;
    velocity: number | null;
    trueTrack: number | null;
    verticalRate: number | null;
    sensors: number[] | null;
    geoAltitude: number | null;
    squawk: string | null;
    spi: boolean;
    positionSource: number;
}

export type FlightStateArray = [
    string, // 0: icao24
    string, // 1: callsign
    string, // 2: origin_country
    number | null, // 3: time_position
    number, // 4: last_contact
    number | null, // 5: longitude
    number | null, // 6: latitude
    number | null, // 7: baro_altitude
    boolean, // 8: on_ground
    number | null, // 9: velocity
    number | null, // 10: true_track
    number | null, // 11: vertical_rate
    number[] | null, // 12: sensors
    number | null, // 13: geo_altitude
    string | null, // 14: squawk
    boolean, // 15: spi
    number // 16: position_source
];
