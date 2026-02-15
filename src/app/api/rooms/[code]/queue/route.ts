import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { roomStore, QueueItem } from "@/lib/store";
import { NextResponse } from "next/server";
import { Track } from "@/types/spotify";

export async function POST(
    request: Request,
    { params }: { params: Promise<{ code: string }> }
) {
    const code = (await params).code;
    const session = await getServerSession(authOptions);

    if (!session) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const room = roomStore.get(code);

    if (!room) {
        return NextResponse.json({ error: "Room not found" }, { status: 404 });
    }

    const { track }: { track: Track } = await request.json();

    if (!track) {
        return NextResponse.json({ error: "Missing track data" }, { status: 400 });
    }

    const queueItem: QueueItem = {
        id: Math.random().toString(36).substring(2, 9),
        track,
        addedBy: session.user?.email || "anonymous",
        votes: [],
        score: 0,
        timestamp: Date.now(),
    };

    room.queue.push(queueItem);

    return NextResponse.json({ success: true, item: queueItem });
}
