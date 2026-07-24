// ======================================
// Conference App V2
// chat.js
// ======================================

const messages = document.getElementById("messages");
const messageInput = document.getElementById("messageInput");
const sendBtn = document.getElementById("sendBtn");

// ======================================
// Send Message
// ======================================

function sendMessage() {

    const message = messageInput.value.trim();

    if (message === "") return;

    socket.emit("chat-message", message);

    messageInput.value = "";

    messageInput.focus();

}

// ======================================
// Send Button
// ======================================

sendBtn.onclick = sendMessage;

// ======================================
// Enter Key
// ======================================

messageInput.addEventListener("keypress", function(e){

    if(e.key === "Enter"){

        sendMessage();

    }

});

// ======================================
// Receive Message
// ======================================

socket.on("chat-message", (data)=>{

    const div = document.createElement("div");

    div.className = "chat-message";

    div.innerHTML =
    `<strong>${data.sender}</strong><br>${data.message}`;

    messages.appendChild(div);

    messages.scrollTop = messages.scrollHeight;

});

// ======================================
// User Joined
// ======================================

socket.on("user-joined",(user)=>{

    const div = document.createElement("div");

    div.className="system-message";

    div.innerHTML=`🟢 <strong>${user.name}</strong> joined the meeting`;

    messages.appendChild(div);

    messages.scrollTop=messages.scrollHeight;

});

// ======================================
// User Left
// ======================================

socket.on("user-left",(id)=>{

    const div=document.createElement("div");

    div.className="system-message";

    div.innerHTML=`🔴 A participant left the meeting`;

    messages.appendChild(div);

    messages.scrollTop=messages.scrollHeight;

});

// ======================================
// Welcome
// ======================================

const welcome=document.createElement("div");

welcome.className="system-message";

welcome.innerHTML="🎉 Welcome to Conference App";

messages.appendChild(welcome);

console.log("Chat Ready");