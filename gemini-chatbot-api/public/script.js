// Ganti dengan API Key yang kamu dapatkan dari Google AI Studio
const GEMINI_API_KEY = "AQ.Ab8RN6KB-LCc_2PJoVhFPRbFIfBBJEDxQ4EGETvCtaK49aM6Bw"; 
const API_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash:generateContent?key=${GEMINI_API_KEY}`;

const chatBox = document.getElementById('chatBox');
const userInput = document.getElementById('userInput');
const sendBtn = document.getElementById('sendBtn');

// Menyimpan riwayat obrolan agar bot memiliki 'Memory' selama sesi berlangsung
let chatHistory = [
    {
        role: "user",
        parts: [{ text: "Sistem: Kamu adalah EduCode Assistant, mentor coding yang santai, ramah, suka pakai emoji, dan ahli dalam programming/machine learning. Jawab pertanyaan user dengan ringkas dan berikan contoh kode jika diperlukan." }]
    },
    {
        role: "model",
        parts: [{ text: "Siap! Aku bakal jadi mentor coding yang asyik buat mereka. Yuk mulai!" }]
    }
];

// Fungsi untuk menampilkan pesan ke layar
function appendMessage(text, sender) {
    const messageDiv = document.createElement('div');
    messageDiv.classList.add('message', `${sender}-message`);
    messageDiv.innerText = text;
    chatBox.appendChild(messageDiv);
    chatBox.scrollTop = chatBox.scrollHeight; // Auto-scroll ke bawah
}

// Fungsi utama untuk memanggil Gemini API
async function getBotResponse(userMessage) {
    // Tambahkan pesan user ke riwayat chat internal
    chatHistory.push({
        role: "user",
        parts: [{ text: userMessage }]
    });

    try {
        const response = await fetch(API_URL, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                contents: chatHistory // Mengirimkan seluruh riwayat agar bot punya konteks (Memory)
            })
        });

        const data = await response.json();
        
        // Mengambil teks respon dari struktur JSON Gemini
        const botText = data.candidates[0].content.parts[0].text;

        // Tambahkan respon bot ke riwayat agar diingat pada chat berikutnya
        chatHistory.push({
            role: "model",
            parts: [{ text: botText }]
        });

        return botText;

    } catch (error) {
        console.error("Error fetching Gemini API:", error);
        return "Aduh, serverku lagi hang nih semenit. Boleh kamu coba tanya lagi? 🤖";
    }
}

// Handler saat tombol kirim ditekan
async function handleSendMessage() {
    const message = userInput.value.trim();
    if (!message) return;

    // 1. Tampilkan pesan user di UI
    appendMessage(message, 'user');
    userInput.value = '';

    // 2. Beri indikasi kalau bot sedang berpikir
    appendMessage("Sedang mengetik...", 'bot');
    const loadingMessage = chatBox.lastChild;

    // 3. Ambil data dari API
    const botResponse = await getBotResponse(message);

    // 4. Hapus tulisan "Sedang mengetik..." dan ganti dengan respon asli
    loadingMessage.innerText = botResponse;
}

// Event Listeners
sendBtn.addEventListener('click', handleSendMessage);
userInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        handleSendMessage();
    }
});