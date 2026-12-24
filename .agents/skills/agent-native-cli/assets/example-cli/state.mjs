// Project state shared by several processes. The lock covers the whole read-change-write cycle, because a lock around
// the write alone still loses updates: two processes read the same version and the second write erases the first.
// The file is replaced by rename, so a crash leaves the old version or the new one, never half of one.

import { randomUUID } from "node:crypto";
import { open, readFile, rename, rm } from "node:fs/promises";
import { setTimeout as sleep } from "node:timers/promises";

const RETRY_MS = 20;

export async function readState(file) {
  return JSON.parse(await readFile(file, "utf8"));
}

async function acquire(lockFile, timeoutMs) {
  const deadline = Date.now() + timeoutMs;
  for (;;) {
    try {
      const handle = await open(lockFile, "wx");
      await handle.writeFile(String(process.pid));
      await handle.close();
      return;
    } catch (error) {
      if (error.code !== "EEXIST") throw error;
      if (Date.now() >= deadline) {
        throw new Error(`${lockFile} is held by another process; if none is running, delete it and retry`, {
          cause: error,
        });
      }
      await sleep(RETRY_MS);
    }
  }
}

async function replaceFile(file, content) {
  const temporary = `${file}.${randomUUID()}.tmp`;
  try {
    const handle = await open(temporary, "wx");
    try {
      await handle.writeFile(content);
      await handle.sync();
    } finally {
      await handle.close();
    }
    await rename(temporary, file);
  } finally {
    await rm(temporary, { force: true });
  }
}

/** Applies `change` to the state under the lock. With `dryRun`, returns the result without writing anything. */
export async function updateState(file, change, { dryRun = false, timeoutMs = 10_000 } = {}) {
  if (dryRun) return change(await readState(file));
  const lockFile = `${file}.lock`;
  await acquire(lockFile, timeoutMs);
  try {
    const next = change(await readState(file));
    await replaceFile(file, `${JSON.stringify(next, null, 2)}\n`);
    return next;
  } finally {
    await rm(lockFile, { force: true });
  }
}
