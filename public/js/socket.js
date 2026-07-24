// ======================================
// Conference App V2
// socket.js
// ======================================

// Socket.IO Connection

const socket = io({

    transports: ["websocket"],

    reconnection: true,

    reconnectionAttempts: Infinity,

    reconnectionDelay: 1000,

    timeout: 20000

});

// ======================================
// Connected
// ======================================

socket.on("connect", () => {

    console.log("✅ Connected");

    console.log("Socket ID:", socket.id);

});

// ======================================
// Disconnected
// ======================================

socket.on("disconnect", (reason) => {

    console.log("❌ Disconnected");

    console.log(reason);

});

// ======================================
// Reconnecting
// ======================================

socket.io.on("reconnect_attempt", (attempt) => {

    console.log("🔄 Reconnecting...");

    console.log("Attempt:", attempt);

});

// ======================================
// Reconnected
// ======================================

socket.io.on("reconnect", (attempt) => {

    console.log("✅ Reconnected");

    console.log("After", attempt, "attempt(s)");

});

// ======================================
// Reconnect Failed
// ======================================

socket.io.on("reconnect_failed", () => {

    console.log("❌ Reconnect Failed");

});

// ======================================
// Connection Error
// ======================================

socket.on("connect_error", (err) => {

    console.error(err);

});

// ======================================
// Socket Errors
// ======================================

socket.on("error", (err) => {

    console.error(err);

});

// ======================================
// Ping
// ======================================

setInterval(() => {

    if (socket.connected) {

        socket.emit("ping");

    }

}, 30000);

// ======================================
// Ready
// ======================================

console.log("Socket Ready");