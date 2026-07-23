// ======================================
// WebRTC Video Manager
// ======================================

let localStream;
let peerConnection;

const localVideo = document.getElementById("localVideo");

const servers = {
    iceServers: [
        {
            urls: "stun:stun.l.google.com:19302"
        }
    ]
};

// ======================================
// Start Camera
// ======================================

async function startCamera() {

    try {

        localStream = await navigator.mediaDevices.getUserMedia({
            video: true,
            audio: true
        });

        localVideo.srcObject = localStream;
        window.localStream = localStream;

        console.log("✅ Camera Started");

        createPeerConnection();

    } catch (err) {

        console.error(err);

    }

}

// ======================================
// Create Peer Connection
// ======================================

function createPeerConnection() {

    peerConnection = new RTCPeerConnection(servers);

    if (localStream) {

        localStream.getTracks().forEach(track => {

            peerConnection.addTrack(track, localStream);

        });

    }

    peerConnection.onicecandidate = (event) => {

        if (event.candidate) {

            socket.emit("ice-candidate", {

                room: roomId,
                candidate: event.candidate

            });

        }

    };

    peerConnection.ontrack = (event) => {

    addRemoteVideo(

        event.streams[0],

        event.streams[0].id

    );

};

    console.log("✅ Peer Connection Created");

}

// ======================================
// Add Remote Video
// ======================================

function addRemoteVideo(stream, id) {

    // Prevent duplicate videos
    if (document.getElementById(id)) return;

    const grid = document.getElementById("videoGrid");

    const card = document.createElement("div");
    card.className = "video-card";
    card.id = id;

    const video = document.createElement("video");

    video.autoplay = true;
    video.playsInline = true;
    video.srcObject = stream;

    const name = document.createElement("div");
    name.className = "user-name";
    name.innerText = "Participant";

    card.appendChild(video);
    card.appendChild(name);

    grid.appendChild(card);

}

// ======================================
// Create Offer
// ======================================

async function createOffer() {

    const offer = await peerConnection.createOffer();

    await peerConnection.setLocalDescription(offer);

    socket.emit("offer", {

        room: roomId,

        offer: offer

    });

    console.log("📤 Offer Sent");

}

// ======================================
// New User Joined
// ======================================

socket.on("user-joined", () => {

    console.log("👤 New User Joined");

    createOffer();

});

// ======================================
// Start Camera
// ======================================

startCamera();

// ======================================
// Receive Offer
// ======================================

socket.on("offer", async (data) => {

    console.log("📥 Offer Received");

    if (!peerConnection) {
        createPeerConnection();
    }

    await peerConnection.setRemoteDescription(
        new RTCSessionDescription(data.offer)
    );

    const answer = await peerConnection.createAnswer();

    await peerConnection.setLocalDescription(answer);

    socket.emit("answer", {

        room: roomId,

        answer: answer

    });

    console.log("📤 Answer Sent");

});

// ======================================
// Receive Answer
// ======================================

socket.on("answer", async (data) => {

    console.log("📥 Answer Received");

    await peerConnection.setRemoteDescription(
        new RTCSessionDescription(data.answer)
    );

});

// ======================================
// Receive ICE Candidate
// ======================================

socket.on("ice-candidate", async (data) => {

    if (!peerConnection) return;

    try {

        await peerConnection.addIceCandidate(
            new RTCIceCandidate(data.candidate)
        );

        console.log("🧊 ICE Candidate Added");

    } catch (err) {

        console.error(err);

    }

});
