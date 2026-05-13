document.addEventListener("DOMContentLoaded", function () {
    const chatToggleBtn = document.getElementById("chat-toggle-btn");
    const chatCloseBtn = document.getElementById("chat-close-btn");
    const chatBox = document.getElementById("chat-box");
    const chatSendBtn = document.getElementById("chat-send-btn");
    const chatInput = document.getElementById("chat-input");
    const chatMessages = document.getElementById("chat-messages");

    function appendMessage(text, sender) {
        const msg = document.createElement("div");
        msg.className = `chat-message ${sender}`;
        msg.textContent = text;
        chatMessages.appendChild(msg);
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }

    async function sendMessage() {
        const text = chatInput.value.trim();
        if (!text) return;

        appendMessage(text, "user");
        chatInput.value = "";

        const loadingMsg = document.createElement("div");
        loadingMsg.className = "chat-message bot";
        loadingMsg.textContent = "思考中...";
        chatMessages.appendChild(loadingMsg);
        chatMessages.scrollTop = chatMessages.scrollHeight;

        try {
            const response = await fetch("/chat-api", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    message: text,
                    page: window.location.pathname
                })
            });

            const data = await response.json();
            loadingMsg.remove();

            if (data.reply) {
                appendMessage(data.reply, "bot");
            } else {
                appendMessage("目前沒有取得回應。", "bot");
            }
        } catch (error) {
            loadingMsg.remove();
            appendMessage("伺服器發生錯誤，請稍後再試。", "bot");
            console.error(error);
        }
    }

    chatToggleBtn.addEventListener("click", function () {
        chatBox.classList.toggle("chat-hidden");
    });

    chatCloseBtn.addEventListener("click", function () {
        chatBox.classList.add("chat-hidden");
    });

    chatSendBtn.addEventListener("click", sendMessage);

    chatInput.addEventListener("keydown", function (e) {
        if (e.key === "Enter") {
            sendMessage();
        }
    });
});