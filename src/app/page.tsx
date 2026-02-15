"use client";

import { useSession, signIn, signOut } from "next-auth/react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function Home() {
  const { data: session } = useSession();
  const [roomCode, setRoomCode] = useState("");
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const createRoom = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/rooms/create", { method: "POST" });
      const data = await res.json();
      if (data.code) {
        router.push(`/room/${data.code}`);
      }
    } catch (error) {
      console.error("Failed to create room", error);
    } finally {
      setLoading(false);
    }
  };

  const joinRoom = async () => {
    if (!roomCode) return;
    setLoading(true);
    try {
      const res = await fetch("/api/rooms/join", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: roomCode }),
      });
      const data = await res.json();
      if (data.success) {
        router.push(`/room/${data.code}`);
      } else {
        alert("Failed to join room: " + (data.error || "Unknown error"));
      }
    } catch (error) {
      console.error("Failed to join room", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex h-screen w-full items-center justify-center bg-gray-50 dark:bg-gray-900 p-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle className="text-2xl font-bold text-center">
            Democratic Jukebox
          </CardTitle>
          <CardDescription className="text-center">
            Queue music collaboratively with friends using Spotify.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {!session ? (
            <div className="flex flex-col items-center gap-4">
              <p className="text-sm text-gray-500 text-center">
                Sign in with Spotify to get started.
              </p>
              <Button
                className="w-full bg-[#1DB954] hover:bg-[#1ed760] text-white font-bold"
                onClick={() => signIn("spotify")}
              >
                Sign in with Spotify
              </Button>
              <div className="relative w-full">
                <div className="absolute inset-0 flex items-center">
                  <span className="w-full border-t" />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="bg-background px-2 text-muted-foreground bg-white dark:bg-gray-950">
                    Or continue with
                  </span>
                </div>
              </div>
              <Button
                variant="outline"
                className="w-full"
                onClick={() => signIn("github")}
              >
                GitHub
              </Button>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="room-code">Join a Room</Label>
                <div className="flex gap-2">
                  <Input
                    id="room-code"
                    placeholder="Enter Room Code"
                    value={roomCode}
                    onChange={(e) => setRoomCode(e.target.value.toUpperCase())}
                  />
                  <Button onClick={joinRoom} disabled={loading || !roomCode}>
                    Join
                  </Button>
                </div>
              </div>

              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <span className="w-full border-t" />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="bg-background px-2 text-muted-foreground bg-white dark:bg-gray-950">
                    Or
                  </span>
                </div>
              </div>

              <Button
                variant="outline"
                className="w-full"
                onClick={createRoom}
                disabled={loading}
              >
                Create a New Room
              </Button>
            </div>
          )}
        </CardContent>
        {session && (
          <CardFooter className="justify-center">
            <Button variant="ghost" size="sm" onClick={() => signOut()}>
              Sign Out
            </Button>
          </CardFooter>
        )}
      </Card>
    </div>
  );
}
