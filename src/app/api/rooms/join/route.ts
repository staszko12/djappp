import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { roomStore } from "@/lib/store";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
    const session = await getServerSession(authOptions);

    if (!session) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { code } = await request.json();

    const room = roomStore.get(code);

    if (!room) {
        return NextResponse.json({ error: "Room not found" }, { status: 404 });
    }

    const userId = session.user?.email || "anonymous";

    if (!room.users.includes(userId)) {
        room.users.push(userId);
    }

    return NextResponse.json({ success: true, code });
}
