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

    if (!session) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const room = roomStore.get(code);

    if (!room) {
        return NextResponse.json({ error: "Room not found" }, { status: 404 });
    }

    const { queueId, type }: { queueId: string; type: "up" | "down" } =
        await request.json();
    const userId = session.user?.email || "anonymous";

    const queueItem = room.queue.find((item) => item.id === queueId);

    if (!queueItem) {
        return NextResponse.json({ error: "Queue item not found" }, { status: 404 });
    }

    // Remove existing vote by this user
    const existingVoteIndex = queueItem.votes.findIndex(
        (v) => v.userId === userId
    );

    if (existingVoteIndex !== -1) {
        const existingVote = queueItem.votes[existingVoteIndex];
        // If clicking same vote type, remove it (toggle off)
        if (existingVote.type === type) {
            queueItem.votes.splice(existingVoteIndex, 1);
        } else {
            // Change vote type
            existingVote.type = type;
        }
    } else {
        // Add new vote
        queueItem.votes.push({ userId, type });
    }

    // Recalculate score
    queueItem.score = queueItem.votes.reduce((acc, v) => {
        return acc + (v.type === "up" ? 1 : -1);
    }, 0);

    return NextResponse.json({ success: true, score: queueItem.score });
}
