import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { roomStore } from "@/lib/store";
import { NextResponse } from "next/server";

export async function GET(
    request: Request,
    { params }: { params: Promise<{ code: string }> } // Params is a promise in Next.js 15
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

    // Return room data (exclude sensitive if any, for now it's fine)
    return NextResponse.json(room);
}
