"use client";

import { useSession } from "next-auth/react";
import { useParams, useRouter } from "next/navigation";
import useSWR from "swr";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Room } from "@/lib/store";
import {
    Loader2,
    Music,
    Plus,
    Play,
    Search,
    Share2,
    Users,
    ThumbsUp,
    ThumbsDown,
} from "lucide-react";
import { useState } from "react";
import { Track } from "@/types/spotify";

const fetcher = (url: string) => fetch(url).then((res) => res.json());

export default function RoomPage() {
    const params = useParams();
    const code = params.code as string;
    const router = useRouter();
    const { data: session } = useSession();

    const {
        data: room,
        error,
        isLoading,
        mutate,
    } = useSWR<Room>(code ? `/api/rooms/${code}` : null, fetcher, {
        refreshInterval: 2000,
    });

    const [isSearchOpen, setIsSearchOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");
    const [searchResults, setSearchResults] = useState<Track[]>([]);
    const [isSearching, setIsSearching] = useState(false);
    const [isPlayingLoading, setIsPlayingLoading] = useState(false);

    const handleSearch = async () => {
        if (!searchQuery) return;
        setIsSearching(true);
        try {
            const res = await fetch(
                `/api/spotify/search?q=${encodeURIComponent(searchQuery)}`
            );
            const data = await res.json();
            if (data.tracks) {
                setSearchResults(data.tracks.items);
            }
        } catch (error) {
            console.error("Search failed", error);
        } finally {
            setIsSearching(false);
        }
    };

    const addToQueue = async (track: Track) => {
        try {
            await fetch(`/api/rooms/${code}/queue`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ track }),
            });
            setIsSearchOpen(false);
            setSearchQuery("");
            setSearchResults([]);
            mutate();
        } catch (error) {
            console.error("Failed to add to queue", error);
        }
    };

    const handleVote = async (queueId: string, type: "up" | "down") => {
        try {
            await fetch(`/api/rooms/${code}/vote`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ queueId, type }),
            });
            mutate();
        } catch (error) {
            console.error("Vote failed", error);
        }
    };

    const handlePlayNext = async () => {
        setIsPlayingLoading(true);
        try {
            const res = await fetch(`/api/rooms/${code}/play`, {
                method: "POST",
            });
            if (!res.ok) {
                const data = await res.json();
                alert(data.error || "Failed to play");
            } else {
                mutate();
            }
        } catch (error) {
            console.error("Play failed", error);
            alert("Something went wrong");
        } finally {
            setIsPlayingLoading(false);
        }
    };

    if (isLoading) {
        return (
            <div className="flex h-screen items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin" />
            </div>
        );
    }

    if (error || (room && "error" in room)) {
        return (
            <div className="flex h-screen flex-col items-center justify-center gap-4">
                <h1 className="text-xl font-bold text-red-500">Room not found</h1>
                <Button onClick={() => router.push("/")}>Go Home</Button>
            </div>
        );
    }

    const userId = session?.user?.email;
    const isHost = userId === room?.hostId;

    return (
        <div className="flex h-screen flex-col bg-background">
            {/* Header */}
            <header className="border-b p-4 flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <Music className="h-6 w-6 text-primary" />
                    <h1 className="text-xl font-bold hidden md:block">
                        Democratic Jukebox
                    </h1>
                </div>
                <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2 bg-muted px-3 py-1 rounded-full text-sm">
                        <span className="font-mono font-bold tracking-widest">{code}</span>
                        <Button
                            variant="ghost"
                            size="icon"
                            className="h-6 w-6"
                            onClick={() => {
                                navigator.clipboard.writeText(window.location.href);
                            }}
                        >
                            <Share2 className="h-3 w-3" />
                        </Button>
                    </div>
                    <div className="flex items-center gap-1 text-sm text-muted-foreground">
                        <Users className="h-4 w-4" />
                        <span>{room?.users.length || 0}</span>
                    </div>
                </div>
            </header>

            {/* Main Content */}
            <main className="flex-1 overflow-hidden flex flex-col md:flex-row">
                {/* Left Panel: Now Playing & Search */}
                <section className="flex-1 p-6 flex flex-col gap-6 md:border-r">
                    <Card className="flex-1 flex flex-col justify-center items-center text-center p-6 bg-secondary/50 border-dashed relative">
                        {room?.currentTrack ? (
                            <div className="flex flex-col items-center gap-4">
                                {room.currentTrack.album.images[0] && (
                                    <img
                                        src={room.currentTrack.album.images[0].url}
                                        alt="Album Art"
                                        className="w-48 h-48 rounded shadow-lg object-cover"
                                    />
                                )}
                                <div>
                                    <h2 className="text-2xl font-bold">
                                        {room.currentTrack.name}
                                    </h2>
                                    <p className="text-muted-foreground">
                                        {room.currentTrack.artists.map((a) => a.name).join(", ")}
                                    </p>
                                </div>
                            </div>
                        ) : (
                            <>
                                <Music className="h-16 w-16 text-muted-foreground mb-4 opacity-20" />
                                <h3 className="text-lg font-medium text-muted-foreground">
                                    No music playing
                                </h3>
                                <p className="text-sm text-muted-foreground/80">
                                    Add songs to the queue to start the party!
                                </p>
                            </>
                        )}

                        {isHost && room?.queue && room.queue.length > 0 && (
                            <div className="absolute bottom-4 right-4">
                                <Button onClick={handlePlayNext} disabled={isPlayingLoading} size="sm" className="gap-2">
                                    {isPlayingLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Play className="h-4 w-4" />}
                                    Play Next
                                </Button>
                            </div>
                        )}
                    </Card>

                    <Button
                        size="lg"
                        className="w-full text-lg h-14"
                        onClick={() => setIsSearchOpen(true)}
                    >
                        <Search className="mr-2 h-5 w-5" />
                        Add a Song
                    </Button>
                </section>

                {/* Right Panel: Queue */}
                <section className="flex-1 p-6 flex flex-col bg-muted/10">
                    <div className="flex items-center justify-between mb-4">
                        <h2 className="text-lg font-semibold">Queue</h2>
                        <span className="text-sm text-muted-foreground">
                            {room?.queue.length || 0} tracks
                        </span>
                    </div>

                    <div className="flex-1 overflow-y-auto space-y-2 pr-2">
                        {room?.queue.length === 0 ? (
                            <div className="text-center py-10 text-muted-foreground">
                                Queue is empty
                            </div>
                        ) : (
                            room?.queue
                                .sort((a, b) => b.score - a.score)
                                .map((item, index) => {
                                    const userVote = item.votes.find((v) => v.userId === userId);
                                    return (
                                        <Card key={item.id} className="p-3 flex items-center gap-3">
                                            <div className="font-mono text-muted-foreground w-6 text-center">
                                                {index + 1}
                                            </div>
                                            {item.track.album.images[2] && (
                                                <img
                                                    src={item.track.album.images[2].url}
                                                    alt="Art"
                                                    className="w-10 h-10 rounded object-cover"
                                                />
                                            )}
                                            <div className="flex-1 min-w-0">
                                                <div className="font-medium truncate">
                                                    {item.track.name}
                                                </div>
                                                <div className="text-xs text-muted-foreground truncate">
                                                    {item.track.artists[0].name}
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-1 text-sm font-medium">
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    className={`h-8 w-8 ${userVote?.type === "up" ? "text-green-500" : ""
                                                        }`}
                                                    onClick={() => handleVote(item.id, "up")}
                                                >
                                                    <ThumbsUp className="h-4 w-4" />
                                                </Button>
                                                <span className="w-6 text-center">{item.score}</span>
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    className={`h-8 w-8 ${userVote?.type === "down" ? "text-red-500" : ""
                                                        }`}
                                                    onClick={() => handleVote(item.id, "down")}
                                                >
                                                    <ThumbsDown className="h-4 w-4" />
                                                </Button>
                                            </div>
                                        </Card>
                                    );
                                })
                        )}
                    </div>
                </section>
            </main>

            {/* Search Dialog */}
            <Dialog open={isSearchOpen} onOpenChange={setIsSearchOpen}>
                <DialogContent className="sm:max-w-[425px]">
                    <DialogHeader>
                        <DialogTitle>Search for a song</DialogTitle>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                        <div className="flex gap-2">
                            <Input
                                placeholder="Search Spotify..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                onKeyDown={(e) => e.key === "Enter" && handleSearch()}
                            />
                            <Button onClick={handleSearch} disabled={isSearching}>
                                {isSearching ? (
                                    <Loader2 className="h-4 w-4 animate-spin" />
                                ) : (
                                    <Search className="h-4 w-4" />
                                )}
                            </Button>
                        </div>
                        <div className="flex-1 max-h-[300px] overflow-y-auto space-y-2">
                            {searchResults.map((track) => (
                                <div
                                    key={track.id}
                                    className="flex items-center justify-between p-2 hover:bg-muted rounded cursor-pointer group"
                                >
                                    <div className="flex items-center gap-3 min-w-0">
                                        {track.album.images[2] && (
                                            <img
                                                src={track.album.images[2].url}
                                                alt="Art"
                                                className="w-10 h-10 rounded object-cover"
                                            />
                                        )}
                                        <div className="min-w-0">
                                            <div className="font-medium truncate text-sm">
                                                {track.name}
                                            </div>
                                            <div className="text-xs text-muted-foreground truncate">
                                                {track.artists[0].name}
                                            </div>
                                        </div>
                                    </div>
                                    <Button
                                        size="sm"
                                        variant="ghost"
                                        className="opacity-0 group-hover:opacity-100"
                                        onClick={() => addToQueue(track)}
                                    >
                                        <Plus className="h-4 w-4" />
                                    </Button>
                                </div>
                            ))}
                            {searchResults.length === 0 && searchQuery && !isSearching && (
                                <div className="text-center text-sm text-muted-foreground py-4">
                                    No results found
                                </div>
                            )}
                        </div>
                    </div>
                </DialogContent>
            </Dialog>
        </div>
    );
}
