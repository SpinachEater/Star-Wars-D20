// Saving and loading. Two stores with the same methods: Firestore, and this browser (trial mode).
//   list() -> [{id, name, version, savedAt, archived}]
//   load(id) -> {id, name, version, savedAt, archived, note, data}
//   save({id, baseVersion, data, note, archived}) -> the new record, or throws Conflict
//   history(id) -> [{version, savedAt, note}]    version(id, n) -> {version, savedAt, note, data}
import { firebaseConfig } from './config.js';

const SDK = 'https://www.gstatic.com/firebasejs/13.5.1';

export class Conflict extends Error {
  constructor(latest) {
    super(`Version ${latest} was already saved somewhere else.`);
    this.latest = latest;
  }
}

const newId = () => crypto.randomUUID();
const byNewest = (a, b) => b.savedAt - a.savedAt;

function localStore() {
  const KEY = 'sheet-trial-v1';
  const read = () => JSON.parse(localStorage.getItem(KEY) || '{}');
  const write = (all) => localStorage.setItem(KEY, JSON.stringify(all));
  const brief = (id, versions) => {
    const last = versions[versions.length - 1];
    return { id, name: last.data.name, ...last };
  };
  return {
    async list() { return Object.entries(read()).map(([id, v]) => brief(id, v)).sort(byNewest); },
    async load(id) { return brief(id, read()[id]); },
    async save({ id = newId(), baseVersion = 0, data, note = '', archived = false }) {
      const all = read();
      const versions = all[id] || [];
      if (versions.length !== baseVersion) throw new Conflict(versions.length);
      const rec = { version: baseVersion + 1, savedAt: Date.now(), note, archived, data };
      all[id] = [...versions, rec];
      write(all);
      return brief(id, all[id]);
    },
    async history(id) { return [...read()[id]].reverse(); },
    async version(id, n) { return read()[id][n - 1]; },
  };
}

function cloudStore(fs, db, uid) {
  const sheets = fs.collection(db, 'users', uid, 'sheets');
  const millis = (t) => (t?.toMillis ? t.toMillis() : Date.now());
  const plain = (d) => ({ ...d.data(), id: d.id, savedAt: millis(d.data().savedAt) });
  return {
    async list() { return (await fs.getDocs(sheets)).docs.map(plain).sort(byNewest); },
    async load(id) { return plain(await fs.getDoc(fs.doc(sheets, id))); },
    async save({ id = newId(), baseVersion = 0, data, note = '', archived = false }) {
      const ref = fs.doc(sheets, id);
      const version = baseVersion + 1;
      await fs.runTransaction(db, async (tx) => {
        const now = await tx.get(ref);
        const latest = now.exists() ? now.data().version : 0;
        if (latest !== baseVersion) throw new Conflict(latest);
        const rec = { version, note, archived, data, savedAt: fs.serverTimestamp() };
        tx.set(ref, { ...rec, name: data.name });
        tx.set(fs.doc(ref, 'versions', String(version)), rec);
      });
      return { id, name: data.name, version, note, archived, data, savedAt: Date.now() };
    },
    async history(id) {
      const q = fs.query(fs.collection(sheets, id, 'versions'), fs.orderBy('version', 'desc'));
      return (await fs.getDocs(q)).docs.map(plain);
    },
    async version(id, n) { return plain(await fs.getDoc(fs.doc(sheets, id, 'versions', String(n)))); },
  };
}

// Calls onUser({user, store}) when someone is signed in and onUser(null) when nobody is.
export async function connect(onUser) {
  if (!firebaseConfig) {
    onUser({ user: null, store: localStore() });
    return { trial: true };
  }
  const [{ initializeApp }, auth, fs] = await Promise.all([
    import(`${SDK}/firebase-app.js`), import(`${SDK}/firebase-auth.js`), import(`${SDK}/firebase-firestore.js`),
  ]);
  const app = initializeApp(firebaseConfig);
  const a = auth.getAuth(app);
  const db = fs.getFirestore(app);
  if (firebaseConfig.emulator) {
    auth.connectAuthEmulator(a, 'http://127.0.0.1:9099', { disableWarnings: true });
    fs.connectFirestoreEmulator(db, '127.0.0.1', 8080);
  }
  auth.onAuthStateChanged(a, (user) => onUser(user ? { user, store: cloudStore(fs, db, user.uid) } : null));
  return {
    trial: false,
    signIn() {
      const google = new auth.GoogleAuthProvider();
      google.setCustomParameters({ prompt: 'select_account' });
      return auth.signInWithPopup(a, google);
    },
    signOut: () => auth.signOut(a),
  };
}
