import { openDB, type DBSchema, type IDBPDatabase } from "idb";
import type {
  ActiveWorkoutState,
  FitplanDataset,
  SyncOutboxItem,
} from "@/types/fitplan";

interface FitplanDBSchema extends DBSchema {
  datasets: {
    key: string; // userId or "local-user"
    value: {
      userId: string;
      dataset: FitplanDataset;
      updatedAt: string;
    };
  };
  sync_outbox: {
    key: string;
    value: SyncOutboxItem & { userId: string };
    indexes: { "by-user": string };
  };
  active_workouts: {
    key: string; // userId
    value: {
      userId: string;
      state: ActiveWorkoutState;
      updatedAt: string;
    };
  };
}

const DB_NAME = "fitplan-offline-v4";
const DB_VERSION = 1;

let dbPromise: Promise<IDBPDatabase<FitplanDBSchema>> | null = null;

function getDb(): Promise<IDBPDatabase<FitplanDBSchema>> {
  if (typeof indexedDB === "undefined") {
    return Promise.reject(new Error("IndexedDB unavailable in this runtime"));
  }
  if (!dbPromise) {
    dbPromise = openDB<FitplanDBSchema>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains("datasets")) {
          db.createObjectStore("datasets", { keyPath: "userId" });
        }
        if (!db.objectStoreNames.contains("sync_outbox")) {
          const outbox = db.createObjectStore("sync_outbox", { keyPath: "id" });
          outbox.createIndex("by-user", "userId");
        }
        if (!db.objectStoreNames.contains("active_workouts")) {
          db.createObjectStore("active_workouts", { keyPath: "userId" });
        }
      },
    });
  }
  return dbPromise;
}

export async function loadOfflineDataset(
  userId: string
): Promise<FitplanDataset | null> {
  try {
    const db = await getDb();
    const record = await db.get("datasets", userId);
    return record?.dataset ?? null;
  } catch {
    return null;
  }
}

export async function saveOfflineDataset(
  userId: string,
  dataset: FitplanDataset
): Promise<void> {
  try {
    const db = await getDb();
    await db.put("datasets", {
      userId,
      dataset,
      updatedAt: new Date().toISOString(),
    });
  } catch {
    // Fallback to localStorage if IndexedDB fails in restricted mode
    try {
      localStorage.setItem(`fitplan-dataset-${userId}`, JSON.stringify(dataset));
    } catch {
      // Ignore storage quota errors cleanly
    }
  }
}

export async function enqueueSyncItem(
  userId: string,
  item: Omit<SyncOutboxItem, "id" | "createdAt" | "retryCount">
): Promise<SyncOutboxItem> {
  const entry: SyncOutboxItem & { userId: string } = {
    ...item,
    userId,
    // Deterministic id per entity + recordId prevents duplicate pending operations
    id: `${userId}:${item.entity}:${item.recordId}`,
    createdAt: new Date().toISOString(),
    retryCount: 0,
  };
  try {
    const db = await getDb();
    await db.put("sync_outbox", entry);
  } catch {
    // Best-effort offline queueing
  }
  return entry;
}

export async function getSyncOutbox(
  userId: string
): Promise<Array<SyncOutboxItem & { userId: string }>> {
  try {
    const db = await getDb();
    return await db.getAllFromIndex("sync_outbox", "by-user", userId);
  } catch {
    return [];
  }
}

export async function removeSyncItem(id: string): Promise<void> {
  try {
    const db = await getDb();
    await db.delete("sync_outbox", id);
  } catch {
    // Ignore
  }
}

export async function clearSyncOutbox(userId: string): Promise<void> {
  try {
    const db = await getDb();
    const items = await db.getAllFromIndex("sync_outbox", "by-user", userId);
    const tx = db.transaction("sync_outbox", "readwrite");
    for (const item of items) {
      await tx.store.delete(item.id);
    }
    await tx.done;
  } catch {
    // Ignore
  }
}

export async function saveActiveWorkoutOffline(
  userId: string,
  state: ActiveWorkoutState | null
): Promise<void> {
  try {
    const db = await getDb();
    if (!state) {
      await db.delete("active_workouts", userId);
    } else {
      await db.put("active_workouts", {
        userId,
        state,
        updatedAt: new Date().toISOString(),
      });
    }
  } catch {
    try {
      if (!state) localStorage.removeItem(`fitplan-active-workout-${userId}`);
      else
        localStorage.setItem(
          `fitplan-active-workout-${userId}`,
          JSON.stringify(state)
        );
    } catch {
      // Ignore
    }
  }
}

export async function loadActiveWorkoutOffline(
  userId: string
): Promise<ActiveWorkoutState | null> {
  try {
    const db = await getDb();
    const row = await db.get("active_workouts", userId);
    return row?.state ?? null;
  } catch {
    try {
      const raw = localStorage.getItem(`fitplan-active-workout-${userId}`);
      return raw ? (JSON.parse(raw) as ActiveWorkoutState) : null;
    } catch {
      return null;
    }
  }
}

export function resetOfflineDbHandleForTests(): void {
  dbPromise = null;
}
