const params=new URLSearchParams(window.location.search);

const roomId=params.get("room");

const host=params.get("host");

const meeting=params.get("meeting");

const type=params.get("type");
// Join the Socket.io room
socket.emit("join-room", roomId, host);

document.getElementById("roomId").textContent=roomId;

document.getElementById("meetingTitle").textContent=meeting;

document.getElementById("hostNameDisplay").textContent=host;

document.getElementById("meetingTypeDisplay").textContent=type;


document.getElementById("leaveBtn").onclick = function () {

    window.location = "/";

};

// Show participants
socket.on("participants", (users) => {

    const list = document.getElementById("participants");

    list.innerHTML = "";

    users.forEach((user) => {

        const li = document.createElement("li");

        li.textContent = user.name;

        list.appendChild(li);

    });

});