// Firestore data layer.
// Collections used (see README for the full schema):
//   users/{uid}              — profile + current plan + streak counters
//   plans/{planId}            — shared reading-plan definitions
//   readingLogs/{uid}_{date} — one doc per person per day
//   posts/{postId}            — community feed items

import {
  doc,
  getDoc,
  setDoc,
  updateDoc,
  collection,
  query,
  where,
  orderBy,
  limit,
  getDocs,
  addDoc,
  arrayUnion,
  serverTimestamp,
  Timestamp,
} from "firebase/firestore";
import { db } from "../firebase";

const DEFAULT_PLAN_ID = "bible-in-a-year";

function todayKey(d = new Date()) {
  return d.toISOString().slice(0, 10); // YYYY-MM-DD, local-enough for a daily streak
}

function dateKeysBack(n) {
  const out = [];
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    out.push(todayKey(d));
  }
  return out;
}

function generateInviteCode() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // no 0/O/1/I, easier to read aloud
  let code = "";
  for (let i = 0; i < 6; i++) code += chars[Math.floor(Math.random() * chars.length)];
  return code;
}

/** Create users/{uid} on first sign-in if it doesn't exist yet. */
export async function ensureUserDoc(authUser) {
  const ref = doc(db, "users", authUser.uid);
  const snap = await getDoc(ref);
  if (!snap.exists()) {
    await setDoc(ref, {
      displayName: authUser.displayName || authUser.email?.split("@")[0] || "Friend",
      email: authUser.email || null,
      planId: DEFAULT_PLAN_ID,
      chaptersCompleted: 0,
      currentStreak: 0,
      longestStreak: 0,
      circleIds: [],
      createdAt: serverTimestamp(),
    });
    await ensureDefaultPlan();
  }
  return ref;
}

/** Seed a starter plan doc once, so the app has something real to point at. */
async function ensureDefaultPlan() {
  const ref = doc(db, "plans", DEFAULT_PLAN_ID);
  const snap = await getDoc(ref);
  if (!snap.exists()) {
    await setDoc(ref, {
      title: "Bible in a Year",
      totalChapters: 365, // adjust to a real plan's chapter count
      durationDays: 365,
      startDate: todayKey(),
      todaysReference: "Genesis 1:1-2:3",
      minutesPerDay: 6,
    });
  }
}

export async function getUserProfile(uid) {
  const snap = await getDoc(doc(db, "users", uid));
  return snap.exists() ? { id: snap.id, ...snap.data() } : null;
}

export async function getPlan(planId) {
  const snap = await getDoc(doc(db, "plans", planId || DEFAULT_PLAN_ID));
  return snap.exists() ? { id: snap.id, ...snap.data() } : null;
}

/** Reading log for a single day, keyed uid_date so it's trivial to look up or overwrite. */
export async function getLog(uid, dateKey = todayKey()) {
  const snap = await getDoc(doc(db, "readingLogs", `${uid}_${dateKey}`));
  return snap.exists() ? snap.data() : null;
}

/** Last N days of logs, oldest first — powers the AnchorLine streak row. */
export async function getRecentLogs(uid, days = 7) {
  const keys = dateKeysBack(days);
  const snaps = await Promise.all(keys.map((k) => getDoc(doc(db, "readingLogs", `${uid}_${k}`))));
  return keys.map((k, i) => ({ date: k, completed: snaps[i].exists() }));
}

/**
 * Mark today's reading complete: writes the log, recalculates the streak
 * (yesterday completed → increment; otherwise restart at 1), and bumps
 * chaptersCompleted + longestStreak on the user doc. Also drops a post in
 * the community feed so a friend's streak milestones are visible.
 */
export async function markTodayComplete(uid, chaptersRead = 3) {
  const today = todayKey();
  const logRef = doc(db, "readingLogs", `${uid}_${today}`);
  const existing = await getDoc(logRef);
  if (existing.exists()) return; // already logged today

  const yesterday = todayKey(new Date(Date.now() - 86400000));
  const yesterdayLog = await getDoc(doc(db, "readingLogs", `${uid}_${yesterday}`));

  const userRef = doc(db, "users", uid);
  const userSnap = await getDoc(userRef);
  const user = userSnap.data() || {};

  const newStreak = yesterdayLog.exists() ? (user.currentStreak || 0) + 1 : 1;
  const newLongest = Math.max(newStreak, user.longestStreak || 0);

  await setDoc(logRef, {
    uid,
    date: today,
    completed: true,
    chaptersRead,
    createdAt: serverTimestamp(),
  });

  await updateDoc(userRef, {
    currentStreak: newStreak,
    longestStreak: newLongest,
    chaptersCompleted: (user.chaptersCompleted || 0) + chaptersRead,
  });

  // Milestone posts every 7 days keep the community feed meaningful, not noisy.
  if (newStreak > 0 && newStreak % 7 === 0 && user.circleIds?.length) {
    await Promise.all(
      user.circleIds.map((circleId) =>
        createPost({
          uid,
          circleId,
          authorName: user.displayName || "A friend",
          type: "streak",
          action: `reached a ${newStreak}-day streak`,
        })
      )
    );
  }
}

export async function createPost({ uid, circleId, authorName, type, action, detail = null }) {
  await addDoc(collection(db, "posts"), {
    uid,
    circleId,
    authorName,
    type,
    action,
    detail,
    createdAt: serverTimestamp(),
  });
}

/** Create a new circle and make the creator its first member. Returns {id, ...data}. */
export async function createCircle(uid, name) {
  const inviteCode = generateInviteCode();
  const ref = await addDoc(collection(db, "circles"), {
    name,
    memberIds: [uid],
    createdBy: uid,
    inviteCode,
    createdAt: serverTimestamp(),
  });
  await updateDoc(doc(db, "users", uid), { circleIds: arrayUnion(ref.id) });
  return { id: ref.id, name, memberIds: [uid], inviteCode };
}

/** Join an existing circle by its invite code. Returns the circle, or null if the code doesn't match anything. */
export async function joinCircleByCode(uid, code) {
  const q = query(collection(db, "circles"), where("inviteCode", "==", code.trim().toUpperCase()), limit(1));
  const snap = await getDocs(q);
  if (snap.empty) return null;
  const circleDoc = snap.docs[0];
  await updateDoc(circleDoc.ref, { memberIds: arrayUnion(uid) });
  await updateDoc(doc(db, "users", uid), { circleIds: arrayUnion(circleDoc.id) });
  return { id: circleDoc.id, ...circleDoc.data() };
}

/** All circles a person belongs to. */
export async function getUserCircles(uid) {
  const userSnap = await getDoc(doc(db, "users", uid));
  const circleIds = userSnap.data()?.circleIds || [];
  if (!circleIds.length) return [];
  const docs = await Promise.all(circleIds.map((id) => getDoc(doc(db, "circles", id))));
  return docs.filter((d) => d.exists()).map((d) => ({ id: d.id, ...d.data() }));
}

/** Most recent posts for one specific circle. */
export async function getPostsForCircle(circleId, max = 20) {
  const q = query(
    collection(db, "posts"),
    where("circleId", "==", circleId),
    orderBy("createdAt", "desc"),
    limit(max)
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

export function relativeTime(timestamp) {
  if (!timestamp) return "just now";
  const ms = timestamp instanceof Timestamp ? timestamp.toMillis() : timestamp;
  const diff = Math.max(0, Date.now() - ms);
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h`;
  return `${Math.floor(hrs / 24)}d`;
}
