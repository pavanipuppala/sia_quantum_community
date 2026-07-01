import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Search } from "lucide-react";

interface BoardFiltersProps {
  search: string;
  setSearch: (val: string) => void;
  category: string;
  setCategory: (val: string) => void;
  difficulty: string;
  setDifficulty: (val: string) => void;
}

export function BoardFilters({
  search,
  setSearch,
  category,
  setCategory,
  difficulty,
  setDifficulty,
}: BoardFiltersProps) {
  return (
    <div className="flex flex-col sm:flex-row gap-4 w-full bg-card p-4 rounded-lg border shadow-sm">
      <div className="relative flex-1">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search communities..."
          className="pl-9"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>
      <Select
        value={category}
        onValueChange={(v) => setCategory(v ? String(v) : "All")}
      >
        <SelectTrigger className="w-full sm:w-[180px]">
          <SelectValue placeholder="Category" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="All">All Categories</SelectItem>
          <SelectItem value="Software">Software</SelectItem>
          <SelectItem value="Hardware">Hardware</SelectItem>
          <SelectItem value="Algorithms">Algorithms</SelectItem>
        </SelectContent>
      </Select>
      <Select
        value={difficulty}
        onValueChange={(v) => setDifficulty(v ? String(v) : "All")}
      >
        <SelectTrigger className="w-full sm:w-[180px]">
          <SelectValue placeholder="Difficulty" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="All">All Difficulties</SelectItem>
          <SelectItem value="Beginner">Beginner</SelectItem>
          <SelectItem value="Intermediate">Intermediate</SelectItem>
          <SelectItem value="Advanced">Advanced</SelectItem>
        </SelectContent>
      </Select>
    </div>
  );
}
