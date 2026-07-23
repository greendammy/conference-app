// ===========================
// Mute / Unmute
// ===========================

const micBtn = document.getElementById("micBtn");

let micEnabled = true;

micBtn.onclick = () => {

    if (!localStream) return;

    micEnabled = !micEnabled;

    localStream.getAudioTracks().forEach(track => {

        track.enabled = micEnabled;

    });

    micBtn.innerHTML = micEnabled
        ? "🎤 Mute"
        : "🔇 Unmute";

};