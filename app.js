// Firebase Configuration with your NEW API Key
const firebaseConfig = {
  apiKey: "AIzaSyBTTns_xudcKjscxA20xLJsttUWviOqimU", 
  authDomain: "photoshareapp-a87d0.firebaseapp.com",
  projectId: "photoshareapp-a87d0",
  storageBucket: "photoshareapp-a87d0.firebasestorage.app",
  messagingSenderId: "697372083682",
  appId: "1:697372083682:web:dc64197ae751c0b64ee5bb"
};

// Initialize
if (!firebase.apps.length) {
    firebase.initializeApp(firebaseConfig);
}
const auth = firebase.auth();
const db = firebase.firestore();

// Login Function
document.getElementById('loginBtn').addEventListener('click', () => {
    const email = document.getElementById('email').value;
    const pass = document.getElementById('password').value;

    auth.signInWithEmailAndPassword(email, pass)
        .then(() => { console.log("Logged In!"); })
        .catch(err => { alert("Error: " + err.message); });
});

// Monitor Auth
auth.onAuthStateChanged(user => {
    if (user) {
        document.getElementById('loginBox').classList.add('hidden');
        document.getElementById('consumerBox').classList.remove('hidden');
        if (user.email === 'admin@creator.com') {
            document.getElementById('creatorBox').classList.remove('hidden');
        }
        loadPhotos();
    } else {
        document.getElementById('loginBox').classList.remove('hidden');
        document.getElementById('creatorBox').classList.add('hidden');
        document.getElementById('consumerBox').classList.add('hidden');
    }
});

function logout() { auth.signOut(); }

function uploadPhoto() {
    const file = document.getElementById('photoInput').files[0];
    const title = document.getElementById('title').value;
    const caption = document.getElementById('caption').value;
    const loc = document.getElementById('location').value;

    if (!file) return alert("Select photo!");

    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = function() {
        db.collection("photos").add({
            image: reader.result,
            title: title,
            caption: caption,
            location: loc,
            likes: 0,
            timestamp: firebase.firestore.FieldValue.serverTimestamp()
        }).then(() => {
            alert("Uploaded!");
            document.getElementById('title').value = '';
        });
    };
}

function loadPhotos() {
    db.collection("photos").orderBy("timestamp", "desc").onSnapshot(snap => {
        const gallery = document.getElementById('photoGallery');
        gallery.innerHTML = "";
        snap.forEach(doc => {
            const data = doc.data();
            gallery.innerHTML += `
                <div class="photo-card">
                    <img src="${data.image}">
                    <h3>${data.title}</h3>
                    <p>${data.caption}</p>
                    <small>📍 ${data.location}</small>
                    <button onclick="likePhoto('${doc.id}')" style="width:auto; padding:5px 10px; background:#28a745; margin-top:10px;">❤️ Like (${data.likes || 0})</button>
                </div>`;
        });
    });
}

function likePhoto(id) {
    db.collection("photos").doc(id).update({ likes: firebase.firestore.FieldValue.increment(1) });
}