
const input = document.getElementById("userInput");
const send = document.getElementById("sendButton");
const mic = document.getElementById("micButton");
const messages = document.getElementById("messages");
const statusText = document.getElementById("statusText");
const subStatus = document.getElementById("subStatus");
const core = document.getElementById("core");

let recognition = null;

function addMessage(text, type) {
  const div = document.createElement("div");
  div.className = "message " + type;

  const author = document.createElement("span");
  author.className = "message-author";
  author.textContent = type === "user" ? "VOCÊ" : "CLEXO";

  div.appendChild(author);
  div.appendChild(document.createTextNode(text));
  messages.appendChild(div);
  messages.scrollTop = messages.scrollHeight;
}

function speak(text) {
  if (!("speechSynthesis" in window)) return;

  window.speechSynthesis.cancel();

  const speech = new SpeechSynthesisUtterance(text);
  speech.lang = "pt-BR";
  speech.rate = 1;
  speech.pitch = 1;

  window.speechSynthesis.speak(speech);
}

function respond(command) {
  const text = command.toLowerCase().trim();
  let answer = "";

  if (text.includes("olá") || text.includes("oi")) {
    answer = "Olá! Estou funcionando e pronto para ajudar.";
  } else if (text.includes("seu nome")) {
    answer = "Meu nome é CLEXO. Sou seu assistente pessoal.";
  } else if (text.includes("horas") || text.includes("horário")) {
    answer = "Agora são " +
      new Date().toLocaleTimeString("pt-BR", {
        hour: "2-digit",
        minute: "2-digit"
      }) + ".";
  } else if (text.includes("data")) {
    answer = "Hoje é " +
      new Date().toLocaleDateString("pt-BR") + ".";
  } else if (text.includes("ajuda")) {
    answer = "Posso informar as horas, a data e responder alguns comandos de demonstração. Minha inteligência artificial ainda será integrada.";
  } else if (text.includes("status")) {
    answer = "Todos os módulos desta demonstração estão funcionando. A conexão com o cérebro de IA ainda está pendente.";
  } else {
    answer = "Recebi seu comando: " + command +
      ". Ainda estou no modo demonstração. Minha inteligência artificial será conectada na próxima etapa.";
  }

  addMessage(answer, "assistant");
  statusText.textContent = "CLEXO RESPONDEU";
  subStatus.textContent = "Aguardando próximo comando...";
  speak(answer);
}

function sendMessage() {
  const command = input.value.trim();
  if (!command) return;

  addMessage(command, "user");
  input.value = "";

  statusText.textContent = "PROCESSANDO";
  subStatus.textContent = "Analisando seu comando...";

  setTimeout(() => respond(command), 400);
}

send.addEventListener("click", sendMessage);

input.addEventListener("keydown", event => {
  if (event.key === "Enter") sendMessage();
});

document.getElementById("clearChat").addEventListener("click", () => {
  messages.innerHTML = "";
  window.speechSynthesis?.cancel();
  statusText.textContent = "CLEXO ESTÁ PRONTO";
  subStatus.textContent = "Conversa limpa.";
});

const SpeechRecognition =
  window.SpeechRecognition ||
  window.webkitSpeechRecognition;

if (SpeechRecognition) {
  recognition = new SpeechRecognition();
  recognition.lang = "pt-BR";
  recognition.continuous = false;
  recognition.interimResults = false;

  recognition.onstart = () => {
    statusText.textContent = "ESTOU ESCUTANDO";
    subStatus.textContent = "Pode falar...";
    core.style.transform = "scale(1.08)";
  };

  recognition.onresult = event => {
    input.value = event.results[0][0].transcript;
    sendMessage();
  };

  recognition.onerror = event => {
    statusText.textContent = "ERRO NO MICROFONE";
    subStatus.textContent = "Verifique a permissão e tente novamente.";
  };

  recognition.onend = () => {
    core.style.transform = "scale(1)";
    if (statusText.textContent === "ESTOU ESCUTANDO") {
      statusText.textContent = "CLEXO ESTÁ PRONTO";
      subStatus.textContent = "Aguardando seu comando...";
    }
  };

  mic.addEventListener("click", () => {
    try {
      recognition.start();
    } catch (error) {
      subStatus.textContent = "Aguarde e tente novamente.";
    }
  });
} else {
  mic.addEventListener("click", () => {
    alert("O reconhecimento de voz não está disponível neste navegador. Tente pelo Chrome atualizado.");
  });
}

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js")
      .catch(error => console.log("SW:", error));
  });
}
