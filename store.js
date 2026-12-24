import fs from "node:fs";
import path from "node:path";
export const cloud = process.env.MODE === "cloud";
if (!["cloud", "local", undefined].includes(process.env.MODE))
  throw Error("MODE must be cloud or local");
let db, bucket;
const dir = process.env.LOCAL_DIR || "private-data";
if (cloud) {
  const { initializeApp, applicationDefault } =
    await import("firebase-admin/app");
  const { getFirestore } = await import("firebase-admin/firestore");
  const { getStorage } = await import("firebase-admin/storage");
  const { PROJECT_ID, BUCKET } = process.env;
  if (!PROJECT_ID || !BUCKET) throw Error("Set PROJECT_ID and BUCKET in .env");
  initializeApp({
    credential: applicationDefault(),
    projectId: PROJECT_ID,
    storageBucket: BUCKET,
  });
  db = getFirestore();
  bucket = getStorage().bucket();
} else {
  const { DatabaseSync } = await import("node:sqlite");
  fs.mkdirSync(dir, { recursive: true });
  db = new DatabaseSync(path.join(dir, "records.db"));
  db.exec(
    "CREATE TABLE IF NOT EXISTS records (key TEXT PRIMARY KEY, value TEXT)",
  );
}
export async function get(key) {
  if (cloud) return (await db.doc(key).get()).data();
  return JSON.parse(
    db.prepare("SELECT value FROM records WHERE key=?").get(key)?.value ||
      "null",
  );
}
export async function remove(key) {
  if (cloud) return db.doc(key).delete();
  db.prepare("DELETE FROM records WHERE key=?").run(key);
}
// Compare versions inside the transaction so concurrent edits cannot overwrite one another silently.
export async function save(key, value, version) {
  function check(old) {
    if (old?.version !== version || (old && version === undefined))
      throw Object.assign(
        Error("Record already exists or has changed. Refresh and try again."),
        { status: 409 },
      );
  }
  if (cloud)
    return db.runTransaction(async (tx) => {
      const ref = db.doc(key);
      check((await tx.get(ref)).data());
      tx.set(ref, value);
    });
  db.exec("BEGIN IMMEDIATE");
  try {
    check(
      JSON.parse(
        db.prepare("SELECT value FROM records WHERE key=?").get(key)?.value ||
          "null",
      ),
    );
    db.prepare("INSERT OR REPLACE INTO records VALUES (?,?)").run(
      key,
      JSON.stringify(value),
    );
    db.exec("COMMIT");
  } catch (e) {
    db.exec("ROLLBACK");
    throw e;
  }
}
export async function projects(uid) {
  if (cloud)
    return (
      await db
        .collection("projects")
        .where("members", "array-contains", uid)
        .select("name", "id", "updated", "cover", "phase", "location")
        .get()
    ).docs.map((x) => x.data());
  return db
    .prepare("SELECT value FROM records WHERE key LIKE 'projects/%'")
    .all()
    .map((r) => JSON.parse(r.value))
    .filter((x) => x.members.includes(uid))
    .map(({ id, name, updated, cover, phase, location }) => ({
      id,
      name,
      updated,
      cover,
      phase,
      location,
    }));
}
export async function putPhoto(key, bytes) {
  if (cloud)
    return bucket.file(key).save(bytes, {
      resumable: false,
      contentType: "application/octet-stream",
    });
  fs.mkdirSync(path.join(dir, path.dirname(key)), { recursive: true });
  fs.writeFileSync(path.join(dir, key), bytes);
}
export function photo(key) {
  return cloud
    ? bucket.file(key).createReadStream()
    : fs.createReadStream(path.join(dir, key));
}
