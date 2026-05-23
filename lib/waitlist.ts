import { promises as fs } from "fs";
import path from "path";

const WAITLIST_DIR = path.join(process.cwd(), "data");
const WAITLIST_FILE = path.join(WAITLIST_DIR, "waitlist.json");

export type WaitlistEntry = {
  email: string;
  createdAt: string;
};

async function ensureFile() {
  await fs.mkdir(WAITLIST_DIR, { recursive: true });
  try {
    await fs.access(WAITLIST_FILE);
  } catch {
    await fs.writeFile(WAITLIST_FILE, "[]", "utf-8");
  }
}

export async function readWaitlist(): Promise<WaitlistEntry[]> {
  await ensureFile();
  const raw = await fs.readFile(WAITLIST_FILE, "utf-8");
  const parsed = JSON.parse(raw) as WaitlistEntry[];
  return Array.isArray(parsed) ? parsed : [];
}

export async function addToWaitlist(email: string): Promise<"added" | "exists"> {
  await ensureFile();
  const list = await readWaitlist();
  const normalized = email.toLowerCase();
  if (list.some((e) => e.email.toLowerCase() === normalized)) {
    return "exists";
  }
  list.push({ email: normalized, createdAt: new Date().toISOString() });
  await fs.writeFile(WAITLIST_FILE, JSON.stringify(list, null, 2), "utf-8");
  return "added";
}
