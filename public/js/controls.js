// ======================================
// Conference App V2
// controls.js
// ======================================

// Buttons
const micBtn = document.getElementById("micBtn");
const cameraBtn = document.getElementById("cameraBtn");
const screenBtn = document.getElementById("screenBtn");
const leaveBtn = document.getElementById("leaveBtn");

// ======================================
// Mute / Unmute
// ======================================

let micEnabled = true;

micBtn.addEventListener("click", () => {

    if (!localStream) return;

    const audioTrack = localStream.getAudioTracks()[0];

    if (!audioTrack) return;

    micEnabled = !micEnabled;

    audioTrack.enabled = micEnabled;

    micBtn.innerHTML = micEnabled
        ? "🎤 Mute"
        : "🔇 Unmute";

    socket.emit(micEnabled ? "unmute" : "mute");

});

// ======================================
// Camera On / Off
// ======================================

let cameraEnabled = true;

cameraBtn.addEventListener("click", () => {

    if (!localStream) return;

    const videoTrack = localStream.getVideoTracks()[0];

    if (!videoTrack) return;

    cameraEnabled = !cameraEnabled;

    videoTrack.enabled = cameraEnabled;

    cameraBtn.innerHTML = cameraEnabled
        ? "📹 Camera"
        : "🚫 Camera";

    socket.emit(cameraEnabled ? "camera-on" : "camera-off");

});

// ======================================
// Screen Sharing
// ======================================

let screenStream = null;

screenBtn.addEventListener("click", async () => {

    try {

        screenStream = await navigator.mediaDevices.getDisplayMedia({

            video: true,
            audio: false

        });

        const screenTrack = screenStream.getVideoTracks()[0];

        for (const id in peerConnections) {

            const sender = peerConnections[id]
                .getSenders()
                .find(sender => sender.track && sender.track.kind === "video");

            if (sender) {

                sender.replaceTrack(screenTrack);

            }

        }

        localVideo.srcObject = screenStream;

        screenBtn.innerHTML = "🛑 Stop Sharing";

        screenTrack.onended = stopScreenShare;

    } catch (err) {

        console.error(err);

    }

});

// ======================================
// Stop Screen Sharing
// ======================================

function stopScreenShare() {

    if (!screenStream) return;

    const cameraTrack = localStream.getVideoTracks()[0];

    for (const id in peerConnections) {

        const sender = peerConnections[id]
            .getSenders()
            .find(sender => sender.track && sender.track.kind === "video");

        if (sender) {

            sender.replaceTrack(cameraTrack);

        }

    }

    localVideo.srcObject = localStream;

    screenStream.getTracks().forEach(track => track.stop());

    screenStream = null;

    screenBtn.innerHTML = "🖥️ Share Screen";

}

// ======================================
// Leave Meeting
// ======================================

leaveBtn.addEventListener("click", () => {

    if (confirm("Leave Meeting?")) {

        if (localStream) {

            localStream.getTracks().forEach(track => {

                track.stop();

            });

        }

        for (const id in peerConnections) {

            peerConnections[id].close();

        }

        socket.disconnect();

        window.location.href = "/";

    }

});

// ======================================
// Keyboard Shortcuts
// ======================================

document.addEventListener("keydown", (e) => {

    // Ignore shortcuts while typing
    if (
        document.activeElement.tagName === "INPUT" ||
        document.activeElement.tagName === "TEXTAREA"
    ) {
        return;
    }

    switch (e.key.toLowerCase()) {

        case "m":
            micBtn.click();
            break;

        case "v":
            cameraBtn.click();
            break;

        case "s":
            screenBtn.click();
            break;

        case "l":
            leaveBtn.click();
            break;

    }

});

// ======================================
// Remote Events
// ======================================

socket.on("mute", (id) => {

    console.log(id + " muted microphone");

});

socket.on("unmute", (id) => {

    console.log(id + " unmuted microphone");

});

socket.on("camera-off", (id) => {

    console.log(id + " turned camera off");

});

socket.on("camera-on", (id) => {

    console.log(id + " turned camera on");

});

// ======================================
// Ready
// ======================================

console.log("✅ Controls Ready");