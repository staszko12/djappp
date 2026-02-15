import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { generateRoomCode, roomStore } from "@/lib/store";
import { NextResponse } from "next/server";

export async function POST() {
    const session = await getServerSession(authOptions);

    if (!session) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const code = generateRoomCode();
    const room = {
        code,
        hostId: session.user?.email || "anonymous", // Fallback, distinct ID needed
        users: [session.user?.email || "anonymous"],
        queue: [],
        isPlaying: false,
        createdAt: Date.now(),
    };

    roomStore.set(code, room);

    return NextResponse.json({ code });
}
