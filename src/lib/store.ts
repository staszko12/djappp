import { Track } from "@/types/spotify";

export interface Vote {
    userId: string;
    type: 'up' | 'down';
}

export interface QueueItem {
    id: string; // unique api id for the queue item
    track: Track;
    addedBy: string;
    votes: Vote[];
    score: number;
    timestamp: number;
}

export interface Room {
    code: string;
    hostId: string;
    users: string[]; // List of user IDs/Names
    queue: QueueItem[];
    currentTrack?: Track;
    isPlaying: boolean;
    createdAt: number;
}

// Global store to persist across hot reloads in development
const globalForStore = globalThis as unknown as {
    roomStore: Map<string, Room>;
};

export const roomStore = globalForStore.roomStore || new Map<string, Room>();

if (process.env.NODE_ENV !== "production") globalForStore.roomStore = roomStore;

export const generateRoomCode = () => {
    return Math.random().toString(36).substring(2, 8).toUpperCase();
};
