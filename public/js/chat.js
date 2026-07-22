const sendBtn = document.getElementById("sendBtn");
const input = document.getElementById("messageInput");
const messages = document.getElementById("messages");

sendBtn.onclick = () => {

    if(input.value==="") return;

    messages.innerHTML +=
    `<p><strong>You:</strong> ${input.value}</p>`;

    input.value="";

    messages.scrollTop = messages.scrollHeight;

};