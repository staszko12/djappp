export interface Image {
    url: string;
    height: number;
    width: number;
}

export interface Artist {
    id: string;
    name: string;
    uri: string;
}

export interface Album {
    id: string;
    name: string;
    images: Image[];
    uri: string;
}

export interface Track {
    id: string;
    name: string;
    artists: Artist[];
    album: Album;
    duration_ms: number;
    uri: string;
}
