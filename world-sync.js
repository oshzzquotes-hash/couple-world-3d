import { initializeApp } from "https://www.gstatic.com/firebasejs/11.1.0/firebase-app.js";
import {
  getDatabase,
  ref,
  set,
  get,
  onValue,
  onDisconnect
} from "https://www.gstatic.com/firebasejs/11.1.0/firebase-database.js";
import { firebaseConfig } from "./firebase-config.js";

const app = initializeApp(firebaseConfig);
const db = getDatabase(app);

export async function saveCharacterProfile(playerId, profile) {
  const cleanId = playerId.trim().toLowerCase();
  await set(ref(db, `profiles/${cleanId}`), {
    ...profile,
    updatedAt: Date.now()
  });
}

export async function loadCharacterProfile(playerId) {
  const cleanId = playerId.trim().toLowerCase();
  const snap = await get(ref(db, `profiles/${cleanId}`));
  return snap.exists() ? snap.val() : null;
}

export function startLiveSync(roomId, playerId, onPlayersUpdate) {
  const cleanId = playerId.trim().toLowerCase();
  const myPresenceRef = ref(db, `rooms/${roomId}/players/${cleanId}`);
  const roomPlayersRef = ref(db, `rooms/${roomId}/players`);

  onDisconnect(myPresenceRef).remove();

  const pushTransform = (transform) => {
    set(myPresenceRef, {
      ...transform,
      lastSeen: Date.now()
    });
  };

  const unsubscribe = onValue(roomPlayersRef, (snap) => {
    onPlayersUpdate(snap.exists() ? snap.val() : {});
  });

  return { pushTransform, unsubscribe };
}
