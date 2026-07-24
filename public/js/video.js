// =========================================
// Conference App V2
// Multi-Participant WebRTC
// Part 1
// =========================================

// URL Parameters
const params = new URLSearchParams(window.location.search);

const roomId = params.get("room");
const host = params.get("host");
const meeting = params.get("meeting");
const type = params.get("type");
const userName = host;

// Socket.IO
// socket comes from socket.js

// =========================================
// Variables
// =========================================

let localStream = null;

// Store ALL peer connections
const peerConnections = {};

// Store ALL remote streams
const remoteStreams = {};

// STUN Server
const configuration = {

    iceServers: [

        {

            urls: "stun:stun.l.google.com:19302"

        }

    ]

};

// =========================================
// HTML
// =========================================

const videoGrid = document.getElementById("videoGrid");

const localVideo = document.getElementById("localVideo");

// =========================================
// Join Room
// =========================================

socket.emit("join-room", {

    roomId: roomId,

    userName: userName

});

// =========================================
// Start Camera
// =========================================

async function startCamera() {

    try {

        localStream = await navigator.mediaDevices.getUserMedia({

            video: true,

            audio: true

        });

        localVideo.srcObject = localStream;

        console.log("Camera Started");

    }

    catch(err){

        console.error(err);

        alert("Camera or microphone blocked.");

    }

}

// =========================================
// Create Peer Connection
// =========================================

function createPeerConnection(socketId){

    const peer = new RTCPeerConnection(configuration);

    peerConnections[socketId]=peer;

    // Add Local Tracks

    localStream.getTracks().forEach(track=>{

        peer.addTrack(track,localStream);

    });

    // ICE

    peer.onicecandidate=(event)=>{

        if(event.candidate){

            socket.emit("ice-candidate",{

                target:socketId,

                candidate:event.candidate

            });

        }

    };

    // Remote Stream

    peer.ontrack=(event)=>{

        addRemoteVideo(

            socketId,

            event.streams[0]

        );

    };

    peer.onconnectionstatechange=()=>{

        console.log(

            socketId,

            peer.connectionState

        );

    };

    return peer;

}

// =========================================
// Add Remote Video
// =========================================

function addRemoteVideo(id,stream){

    if(remoteStreams[id]) return;

    remoteStreams[id]=stream;

    const card=document.createElement("div");

    card.className="video-card";

    card.id="video-"+id;

    const video=document.createElement("video");

    video.autoplay=true;

    video.playsInline=true;

    video.srcObject=stream;

    const label=document.createElement("div");

    label.className="user-name";

    label.innerHTML="Participant";

    card.appendChild(video);

    card.appendChild(label);

    videoGrid.appendChild(card);

}

// =========================================
// Remove Remote Video
// =========================================

function removeRemoteVideo(id){

    delete remoteStreams[id];

    if(peerConnections[id]){

        peerConnections[id].close();

        delete peerConnections[id];

    }

    const card=document.getElementById(

        "video-"+id

    );

    if(card){

        card.remove();

    }

}

// =========================================
// Start
// =========================================

startCamera();
// =========================================
// PART 2
// Offer • Answer • ICE • Existing Users
// =========================================

// Existing users already in room
socket.on("all-users", async (users) => {

    console.log("Users In Room:", users);

    for (const user of users) {

        if (user.id === socket.id) continue;

        const peer = createPeerConnection(user.id);

        const offer = await peer.createOffer();

        await peer.setLocalDescription(offer);

        socket.emit("offer", {

            target: user.id,

            offer: offer

        });

    }

});

// =========================================
// New User Joined
// =========================================

socket.on("user-joined", async (user) => {

    console.log("New User:", user.name);

    if (peerConnections[user.id]) return;

    const peer = createPeerConnection(user.id);

    const offer = await peer.createOffer();

    await peer.setLocalDescription(offer);

    socket.emit("offer", {

        target: user.id,

        offer: offer

    });

});

// =========================================
// Receive Offer
// =========================================

socket.on("offer", async (data) => {

    let peer = peerConnections[data.sender];

    if (!peer) {

        peer = createPeerConnection(data.sender);

    }

    await peer.setRemoteDescription(

        new RTCSessionDescription(data.offer)

    );

    const answer = await peer.createAnswer();

    await peer.setLocalDescription(answer);

    socket.emit("answer", {

        target: data.sender,

        answer: answer

    });

    console.log("Answer Sent");

});

// =========================================
// Receive Answer
// =========================================

socket.on("answer", async (data) => {

    const peer = peerConnections[data.sender];

    if (!peer) return;

    await peer.setRemoteDescription(

        new RTCSessionDescription(data.answer)

    );

    console.log("Answer Received");

});

// =========================================
// Receive ICE Candidate
// =========================================

socket.on("ice-candidate", async (data) => {

    const peer = peerConnections[data.sender];

    if (!peer) return;

    if (data.candidate) {

        try {

            await peer.addIceCandidate(

                new RTCIceCandidate(data.candidate)

            );

        }

        catch (err) {

            console.error(err);

        }

    }

});

// =========================================
// User Left
// =========================================

socket.on("user-left", (id) => {

    console.log("User Left:", id);

    removeRemoteVideo(id);

});

// =========================================
// PART 3
// Controls • Screen Share • Cleanup
// =========================================

// ----------------------------
// Mute / Unmute
// ----------------------------

const micBtn = document.getElementById("micBtn");

if (micBtn) {

    micBtn.onclick = () => {

        const audioTrack = localStream.getAudioTracks()[0];

        if (!audioTrack) return;

        audioTrack.enabled = !audioTrack.enabled;

        micBtn.innerHTML = audioTrack.enabled
            ? "🎤 Mute"
            : "🔇 Unmute";

    };

}

// ----------------------------
// Camera On / Off
// ----------------------------

const cameraBtn = document.getElementById("cameraBtn");

if (cameraBtn) {

    cameraBtn.onclick = () => {

        const videoTrack = localStream.getVideoTracks()[0];

        if (!videoTrack) return;

        videoTrack.enabled = !videoTrack.enabled;

        cameraBtn.innerHTML = videoTrack.enabled
            ? "📹 Camera"
            : "🚫 Camera";

    };

}

// ----------------------------
// Screen Share
// ----------------------------

const screenBtn = document.getElementById("screenBtn");

if (screenBtn) {

    screenBtn.onclick = async () => {

        try {

            const displayStream =
                await navigator.mediaDevices.getDisplayMedia({

                    video: true

                });

            const screenTrack =
                displayStream.getVideoTracks()[0];

            for (const id in peerConnections) {

                const sender =
                    peerConnections[id]
                    .getSenders()
                    .find(s => s.track &&
                        s.track.kind === "video");

                if (sender) {

                    sender.replaceTrack(screenTrack);

                }

            }

            localVideo.srcObject = displayStream;

            screenTrack.onended = () => {

                const cameraTrack =
                    localStream.getVideoTracks()[0];

                for (const id in peerConnections) {

                    const sender =
                        peerConnections[id]
                        .getSenders()
                        .find(s => s.track &&
                            s.track.kind === "video");

                    if (sender) {

                        sender.replaceTrack(cameraTrack);

                    }

                }

                localVideo.srcObject = localStream;

            };

        }

        catch (err) {

            console.error(err);

        }

    };

}

// ----------------------------
// Leave Meeting
// ----------------------------

const leaveBtn = document.getElementById("leaveBtn");

if (leaveBtn) {

    leaveBtn.onclick = () => {

        if (localStream) {

            localStream.getTracks().forEach(track => {

                track.stop();

            });

        }

        Object.values(peerConnections).forEach(peer => {

            peer.close();

        });

        socket.disconnect();

        window.location.href = "/";

    };

}

// ----------------------------
// Cleanup
// ----------------------------

window.addEventListener("beforeunload", () => {

    if (localStream) {

        localStream.getTracks().forEach(track => {

            track.stop();

        });

    }

    Object.values(peerConnections).forEach(peer => {

        peer.close();

    });

});

// ----------------------------
// Ready
// ----------------------------

console.log("✅ Conference App Video Ready");