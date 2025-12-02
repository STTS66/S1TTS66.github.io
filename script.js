// --- 1. НАСТРОЙКИ FIREBASE ---
// Вставь сюда то, что ты скопировал в консоли Firebase (const firebaseConfig = {...})
// !!! ЗАМЕНИ ЭТОТ БЛОК НА СВОЙ !!!
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import { getFirestore, collection, addDoc, query, orderBy, onSnapshot } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyA9igzj4u9JjCx2AtYp-3xz3LnfNIjXVH0",
  authDomain: "sttts-f1ac2.firebaseapp.com",
  projectId: "sttts-f1ac2",
  storageBucket: "sttts-f1ac2.firebasestorage.app",
  messagingSenderId: "968057605508",
  appId: "1:968057605508:web:f412a4ef854e0ac35821d1",
  measurementId: "G-NNZTS711RD"
};

// Инициализация
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

// --- 2. ЛОГИКА АДМИНОВ ---
const admins = [
    { login: "4BD4LB3K", pass: "sjfidhak1231$_" },
    { login: "STTS", pass: "awdgadwgda12129_&^^1" }
];

let currentUser = null;

// --- 3. ОБРАБОТЧИКИ СОБЫТИЙ ---

// Кнопка входа
document.getElementById('login-btn').addEventListener('click', handleLogin);

// Кнопки меню
document.getElementById('menu-projects').addEventListener('click', () => showSection('projects'));
document.getElementById('menu-create').addEventListener('click', () => showSection('create'));
document.getElementById('logout-btn').addEventListener('click', () => location.reload());

// Кнопка публикации
document.getElementById('publish-btn').addEventListener('click', publishProject);


// --- 4. ФУНКЦИИ ---

function handleLogin() {
    const loginInput = document.getElementById("username").value;
    const passInput = document.getElementById("password").value;
    const errorMsg = document.getElementById("login-error");

    const isAdmin = admins.find(a => a.login === loginInput && a.pass === passInput);

    if (isAdmin) {
        currentUser = { name: loginInput, role: 'admin' };
        enterSite();
    } else {
        if (loginInput.trim() !== "") {
            currentUser = { name: loginInput, role: 'user' };
            enterSite();
        } else {
            errorMsg.textContent = "Введите логин!";
        }
    }
}

function enterSite() {
    document.getElementById("login-screen").style.display = "none";
    document.getElementById("app-container").style.display = "flex";

    if (currentUser.role === 'admin') {
        document.getElementById("menu-create").style.display = "block";
    }

    // Запускаем прослушку базы данных
    listenToProjects();
}

function showSection(sectionId) {
    document.getElementById("projects-section").style.display = "none";
    document.getElementById("create-section").style.display = "none";
    
    document.getElementById('menu-projects').classList.remove('active');
    document.getElementById('menu-create').classList.remove('active');

    if (sectionId === 'projects') {
        document.getElementById("projects-section").style.display = "block";
        document.getElementById('menu-projects').classList.add('active');
    } else if (sectionId === 'create') {
        document.getElementById("create-section").style.display = "block";
        document.getElementById('menu-create').classList.add('active');
    }
}

// --- 5. РАБОТА С БАЗОЙ ДАННЫХ (САМОЕ ВКУСНОЕ) ---

// Публикация в базу
async function publishProject() {
    const text = document.getElementById("project-text").value;
    if (!text) return alert("Текст пустой!");

    try {
        await addDoc(collection(db, "projects"), {
            author: currentUser.name,
            content: text,
            date: new Date().toLocaleString(),
            timestamp: Date.now() // Для сортировки
        });
        
        alert("Опубликовано на сервер!");
        document.getElementById("project-text").value = "";
        showSection('projects');
    } catch (e) {
        console.error("Error adding document: ", e);
        alert("Ошибка при отправке! Проверь консоль.");
    }
}

// Чтение из базы в реальном времени
function listenToProjects() {
    const q = query(collection(db, "projects"), orderBy("timestamp", "desc"));
    
    // onSnapshot - это магия. Она сама обновляет экран, когда кто-то добавляет запись в базу.
    onSnapshot(q, (querySnapshot) => {
        const container = document.getElementById("projects-container");
        container.innerHTML = ""; // Очищаем старое

        if (querySnapshot.empty) {
            container.innerHTML = "<p>Проектов пока нет.</p>";
            return;
        }

        querySnapshot.forEach((doc) => {
            const proj = doc.data();
            const card = document.createElement("div");
            card.className = "project-card";
            
            // Генерируем уникальный ID для кнопки копирования
            const uniqueId = doc.id; 

            card.innerHTML = `
                <small style="color: #888;">Автор: ${proj.author} | ${proj.date}</small>
                <div class="project-text" id="${uniqueId}">${escapeHtml(proj.content)}</div>
                <button class="copy-btn" id="btn-${uniqueId}">Копировать</button>
            `;
            container.appendChild(card);

            // Вешаем событие на кнопку копирования
            document.getElementById(`btn-${uniqueId}`).addEventListener('click', () => {
                copyText(uniqueId);
            });
        });
    });
}

function copyText(elementId) {
    const text = document.getElementById(elementId).innerText;
    navigator.clipboard.writeText(text).then(() => alert("Скопировано!"));
}

function escapeHtml(text) {
    if (!text) return "";
    return text
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}