import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { roomStore } from "@/lib/store";
import { NextResponse } from "next/server";

export async function POST(
    request: Request,
    { params }: { params: Promise<{ code: string }> }
) {
    const code = (await params).code;
    const session = await getServerSession(authOptions);

    if (!session || !session.accessToken) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const room = roomStore.get(code);

    if (!room) {
        return NextResponse.json({ error: "Room not found" }, { status: 404 });
    }

    const userId = session.user?.email || "anonymous";

    if (room.hostId !== userId) {
        return NextResponse.json(
            { error: "Only the host can control playback" },
            { status: 403 }
        );
    }

    if (room.queue.length === 0) {
        return NextResponse.json({ error: "Queue is empty" }, { status: 400 });
    }

    // Sort queue by score
    room.queue.sort((a, b) => b.score - a.score);

    const nextItem = room.queue[0];
    const trackUri = nextItem.track.uri;

    try {
        const spotifyRes = await fetch("https://api.spotify.com/v1/me/player/play", {
            method: "PUT",
            headers: {
                Authorization: `Bearer ${session.accessToken}`,
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                uris: [trackUri],
            }),
        });

        if (!spotifyRes.ok && spotifyRes.status !== 204) {
            const err = await spotifyRes.json();
            console.error("Spotify Play Error", err);
            // It might fail if no active device is found
            return NextResponse.json(
                { error: "Failed to start playback. Make sure Spotify is open." },
                { status: 500 }
            );
        }

        // Update room state
        room.currentTrack = nextItem.track;
        room.isPlaying = true;

        // Remove from queue
        room.queue.shift();

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error("Playback error", error);
        return NextResponse.json(
            { error: "Internal Server Error" },
            { status: 500 }
        );
    }
}
