const form = document.getElementById('chat-form');
const input = document.getElementById('user-input');
const chatBox = document.getElementById('chat-box');

// Array untuk menyimpan riwayat percakapan sesuai format backend
let conversationHistory = [];

form.addEventListener('submit', async function (e) {
  e.preventDefault();

  const userMessage = input.value.trim();
  if (!userMessage) return;

  // 1. Tampilkan pesan user di UI
  appendMessage('user', userMessage);
  input.value = '';

  // 2. Simpan pesan user ke dalam riwayat (gunakan role 'user')
  conversationHistory.push({ role: 'user', text: userMessage });

  // 3. Tampilkan pesan "Thinking..." sementara
  const thinkingMessageElement = appendMessage('bot', 'Gemini sedang berpikir...');

  try {
    // 4. Ambil data dari API backend (/api/chat)
    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ conversation: conversationHistory }),
    });

    const data = await response.json();

    // Hapus pesan "Thinking..." setelah mendapat respon
    thinkingMessageElement.remove();

    if (response.ok) {
      // 5. Tampilkan jawaban asli dari Gemini
      appendMessage('bot', data.result);
      
      // 6. Simpan jawaban bot ke riwayat (gunakan role 'model' agar sesuai standar Gemini)
      conversationHistory.push({ role: 'model', text: data.result });
    } else {
      // Jika backend mengirimkan error
      appendMessage('bot', `Error: ${data.message || 'Gagal memuat respon.'}`);
    }

  } catch (error) {
    // Hapus pesan "Thinking..." jika koneksi gagal
    thinkingMessageElement.remove();
    console.error('Error fetching chat:', error);
    appendMessage('bot', 'Maaf, terjadi kesalahan koneksi ke server.');
  }
});

// Modifikasi sedikit fungsi appendMessage agar mengembalikan elemen teksnya 
// (supaya teks "Thinking..." bisa dihapus nantinya)
function appendMessage(sender, text) {
  const msg = document.createElement('div');
  msg.classList.add('message', sender);

  // Pastikan text memiliki nilai, jika tidak berikan string kosong
  const safeText = text || '';

  if (sender === 'bot') {
    // Cek apakah library marked sudah aktif di browser
    if (typeof marked !== 'undefined') {
      msg.innerHTML = marked.parse(safeText);
    } else {
      // Fallback jika library marked belum termuat
      msg.textContent = safeText.replace(/\n/g, '<br>');
    }
  } else {
    msg.textContent = safeText;
  }

  chatBox.appendChild(msg);
  chatBox.scrollTop = chatBox.scrollHeight;
  return msg;
}