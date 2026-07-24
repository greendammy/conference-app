// ==========================================
// Conference App V2
// room.js
// ==========================================

// URL Parameters


// ==========================================
// Meeting Details
// ==========================================

document.getElementById("roomId").textContent = roomId || "";

document.getElementById("meetingTitle").textContent =
meeting || "Conference Meeting";

document.getElementById("hostNameDisplay").textContent =
host || "Unknown";

document.getElementById("meetingTypeDisplay").textContent =
type || "Live Video";

// ==========================================
// Join Room
// ==========================================

socket.emit("join-room", {

    roomId: roomId,

    userName: host

});

// ==========================================
// Participants
// ==========================================

socket.on("participants", (users) => {

    const list = document.getElementById("participants");

    list.innerHTML = "";

    users.forEach(user => {

        const li = document.createElement("li");

        if (user.name === host) {

            li.innerHTML = "👑 " + user.name;

        } else {

            li.innerHTML = "👤 " + user.name;

        }

        list.appendChild(li);

    });

});

// ==========================================
// User Joined
// ==========================================

socket.on("user-joined", (user) => {

    console.log(user.name + " joined");

});

// ==========================================
// User Left
// ==========================================

socket.on("user-left", (id) => {

    console.log(id + " left");

});

// ==========================================
// Leave Meeting
// ==========================================

document.getElementById("leaveBtn").onclick = () => {

    if (confirm("Leave meeting?")) {

        window.location.href = "/";

    }

};

// ==========================================
// Ready
// ==========================================

console.log("Room Ready");