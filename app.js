import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.0/firebase-app.js";
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/10.14.0/firebase-auth.js";
import {
  getFirestore,
  collection,
  addDoc,
  deleteDoc,
  doc,
  query,
  where,
  onSnapshot,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.14.0/firebase-firestore.js";
 
const firebaseConfig = {
  apiKey: "AIzaSyB3ulfp7nKOh_5u-D_5zgvQjfozkgu-GZ4",
  authDomain: "osobne-biljeske-aldin.firebaseapp.com",
  projectId: "osobne-biljeske-aldin",
  storageBucket: "osobne-biljeske-aldin.firebasestorage.app",
  messagingSenderId: "1090315071197",
  appId: "1:1090315071197:web:4fa6289036b571ef60f534",
  measurementId: "G-6XPPKFW09B"
};
 
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const provider = new GoogleAuthProvider();
 
const googleBtn = document.getElementById("google-btn");
const logoutBtn = document.getElementById("logout-btn");
const userInfoEl = document.getElementById("user-info");
const authSection = document.getElementById("auth-section");
const notesSection = document.getElementById("notes-section");
const statusMsg = document.getElementById("status-msg");
const noteForm = document.getElementById("note-form");
const titleInput = document.getElementById("note-title");
const contentInput = document.getElementById("note-content");
const notesList = document.getElementById("notes-list");
const notesCount = document.getElementById("notes-count");
 
let unsubscribeNotes = null;
 
googleBtn.addEventListener("click", async () => {
  statusMsg.textContent = "";
  try {
    await signInWithPopup(auth, provider);
  } catch (err) {
    statusMsg.textContent =
      err.code === "auth/unauthorized-domain"
        ? `Domena ${location.hostname} nije dozvoljena. Dodaj je u Firebase konzoli: Authentication → Settings → Authorized domains.`
        : "Greška pri prijavi: " + err.message;
  }
});
 
logoutBtn.addEventListener("click", async () => {
  await signOut(auth);
});
 
function escapeHtml(str = "") {
  return str
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}
 
function renderNotes(docs) {
  notesCount.textContent = String(docs.length);
  if (docs.length === 0) {
    notesList.innerHTML = `<p class="subtitle">Još nemaš nijednu bilješku. Dodaj prvu lijevo.</p>`;
    return;
  }
 
  notesList.innerHTML = docs
    .map((d) => {
      const data = d.data();
      return `
        <article class="note-item">
          <div class="note-item-top">
            <h3>${escapeHtml(data.title)}</h3>
            <button class="btn btn-danger" data-id="${d.id}" aria-label="Obriši bilješku">Obriši</button>
          </div>
          <p>${escapeHtml(data.content)}</p>
        </article>
      `;
    })
    .join("");
 
  notesList.querySelectorAll("button[data-id]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const noteId = btn.getAttribute("data-id");
      await deleteDoc(doc(db, "notes", noteId));
    });
  });
}
 
onAuthStateChanged(auth, (user) => {
  if (unsubscribeNotes) {
    unsubscribeNotes();
    unsubscribeNotes = null;
  }
 
  if (user) {
    const avatarHtml = user.photoURL
      ? `<img src="${escapeHtml(user.photoURL)}" alt="Avatar" class="avatar" referrerpolicy="no-referrer" />`
      : "";
    userInfoEl.innerHTML = `${avatarHtml}<span><b>${escapeHtml(user.displayName || "Korisnik")}</b><br><small>${escapeHtml(user.email || "")}</small></span>`;
    logoutBtn.style.display = "inline-block";
    authSection.style.display = "none";
    notesSection.style.display = "grid";
 
    const q = query(
      collection(db, "notes"),
      where("uid", "==", user.uid)
    );
 
    unsubscribeNotes = onSnapshot(
      q,
      (snapshot) => {
        // Sortiranje u pregledniku (najnovije prvo), pa Firestore indeks nije potreban.
        // Tek dodana bilješka još nema vrijeme sa servera, zato ide na vrh.
        const time = (d) => d.data().createdAt?.toMillis() ?? Number.MAX_SAFE_INTEGER;
        renderNotes([...snapshot.docs].sort((a, b) => time(b) - time(a)));
      },
      (err) => {
        notesList.innerHTML = `<p class="status-msg">Greška pri učitavanju bilješki: ${escapeHtml(err.message)}</p>`;
      }
    );
  } else {
    userInfoEl.textContent = "Niste prijavljeni.";
    logoutBtn.style.display = "none";
    authSection.style.display = "block";
    notesSection.style.display = "none";
    notesList.innerHTML = "";
    notesCount.textContent = "0";
  }
});
 
noteForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const user = auth.currentUser;
  if (!user) return;
 
  const title = titleInput.value.trim();
  const content = contentInput.value.trim();
  if (!title || !content) return;
 
  await addDoc(collection(db, "notes"), {
    uid: user.uid,
    title,
    content,
    createdAt: serverTimestamp()
  });
 
  noteForm.reset();
  titleInput.focus();
});