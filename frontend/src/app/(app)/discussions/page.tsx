"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { fetchApi } from "@/lib/api";
import { BoardCard } from "@/components/discussions/BoardCard";
import { BoardFilters } from "@/components/discussions/BoardFilters";
import { normalizeCommunity } from "@/lib/communities";
import { Loader2 } from "lucide-react";

export default function DiscussionsPage() {
  const [boards, setBoards] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [difficulty, setDifficulty] = useState("");

  useEffect(() => {
    async function loadBoards() {
      setLoading(true);
      try {
        let query = "";
        const params = new URLSearchParams();
        if (search) params.append("q", search);
        if (category && category !== "All") params.append("category", category);
        if (difficulty && difficulty !== "All") params.append("difficulty", difficulty);
        if (params.toString()) query = `?${params.toString()}`;
        
        const data = await fetchApi(`/communities${query}`);
        setBoards((data || []).map(normalizeCommunity));
      } catch (err) {
        console.error("Failed to load boards:", err);
      } finally {
        setLoading(false);
      }
    }
    loadBoards();
  }, [search, category, difficulty]);

  return (
    <div className="flex flex-col gap-6 w-full max-w-6xl mx-auto">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold tracking-tight">Discussion Boards</h1>
        <p className="text-muted-foreground">
          Join a board to collaborate, ask questions, and share resources.
        </p>
      </div>

      <BoardFilters 
        search={search} setSearch={setSearch}
        category={category} setCategory={setCategory}
        difficulty={difficulty} setDifficulty={setDifficulty}
      />

      {loading ? (
        <div className="flex h-40 items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : boards.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {boards.map((board) => (
            <BoardCard key={board.id} board={board} />
          ))}
        </div>
      ) : (
        <div className="flex h-40 flex-col items-center justify-center rounded-lg border border-dashed text-center">
          <h3 className="text-lg font-semibold">No boards found</h3>
          <p className="text-sm text-muted-foreground">Try adjusting your filters or search query.</p>
        </div>
      )}
    </div>
  );
}
