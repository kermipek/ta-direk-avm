"use client";
import { Megaphone } from "lucide-react";
import { useContent } from "./ContentContext";
import useToday from "./useToday";

export default function Announcement() {
  const { announcement: a } = useContent();
  const today = useToday();
  if (!today || !a?.enabled || !a.text) return null;
  if (a.from && today < a.from) return null;
  if (a.to && today > a.to) return null;
  return (
    <div role="status" className={`${a.tone === "red" ? "bg-tag" : "bg-green-700"} px-4 py-2 text-center text-sm font-bold text-white`}>
      <Megaphone className="mr-2 inline h-4 w-4" />{a.text}
    </div>
  );
}
