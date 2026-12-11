import { useEffect, useState } from "react";
import { Save } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { addCycle, loadCycles, type Cycle } from "@/lib/cycles";

const cls = "h-11 w-full rounded-lg border border-input bg-card px-3 text-base outline-hidden focus-visible:ring-3 focus-visible:ring-ring/40";

export function SaveCycle({ search, defaultName }: { search: Cycle["search"]; defaultName: string }) {
  const [name, setName] = useState(defaultName);
  const [folder, setFolder] = useState("");
  const [startDate, setStartDate] = useState(new Date().toISOString().slice(0, 10));
  const [folders, setFolders] = useState<string[]>([]);
  const [saved, setSaved] = useState(false);
  useEffect(() => setFolders([...new Set(loadCycles().map((c) => c.folder.trim()).filter(Boolean))]), []);
  if (saved) return <p className="text-sm">Saved to <b>{folder.trim() || "Unsorted"}</b>. <Link to="/cycles" className="font-medium text-primary underline">View saved cycles</Link></p>;
  return (
    <form className="space-y-3" onSubmit={(e) => { e.preventDefault(); if (!name.trim()) return; addCycle({ name: name.trim(), folder: folder.trim(), startDate, search }); setSaved(true); }}>
      <div><label htmlFor="cname" className="mb-1 block text-sm font-medium">Cycle name</label><input id="cname" required value={name} onChange={(e) => setName(e.target.value)} className={cls} /></div>
      <div><label htmlFor="cfolder" className="mb-1 block text-sm font-medium">Folder</label><input id="cfolder" list="cfolders" placeholder="e.g. Pond A" value={folder} onChange={(e) => setFolder(e.target.value)} className={cls} />
        <datalist id="cfolders">{folders.map((f) => <option key={f} value={f} />)}</datalist></div>
      <div><label htmlFor="cstart" className="mb-1 block text-sm font-medium">Start date</label><input id="cstart" type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className={cls} /></div>
      <Button type="submit" className="w-full bg-ocean"><Save className="size-4" />Save this cycle</Button>
    </form>
  );
}
