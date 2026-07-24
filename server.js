const express = require("express");
const http = require("http");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
    cors: {
        origin: "*"
    }
});

app.use(express.static("public"));

app.get("/", (req, res) => {
    res.sendFile(__dirname + "/public/index.html");
});

// ===========================
// Rooms
// ===========================

const rooms = {};

// ===========================
// Socket Connection
// ===========================

io.on("connection", (socket) => {

    console.log("User Connected:", socket.id);

    // ===========================
    // Join Room
    // ===========================

    socket.on("join-room", ({ roomId, userName }) => {

        socket.join(roomId);

        socket.roomId = roomId;
        socket.userName = userName;

        if (!rooms[roomId]) {

            rooms[roomId] = [];

        }

        rooms[roomId].push({

            id: socket.id,
            name: userName

        });

        // Send all participants to new user
        socket.emit("all-users", rooms[roomId]);

        // Notify others
        socket.to(roomId).emit("user-joined", {

            id: socket.id,
            name: userName

        });

        // Update participant list
        io.to(roomId).emit("participants", rooms[roomId]);

        console.log(userName + " joined " + roomId);

    });

    // ===========================
    // WebRTC Offer
    // ===========================

    socket.on("offer", (data) => {

        io.to(data.target).emit("offer", {

            offer: data.offer,

            sender: socket.id

        });

    });

    // ===========================
    // WebRTC Answer
    // ===========================

    socket.on("answer", (data) => {

        io.to(data.target).emit("answer", {

            answer: data.answer,

            sender: socket.id

        });

    });

    // ===========================
    // ICE Candidate
    // ===========================

    socket.on("ice-candidate", (data) => {

        io.to(data.target).emit("ice-candidate", {

            candidate: data.candidate,

            sender: socket.id

        });

    });

    // ===========================
    // Chat
    // ===========================

    socket.on("chat-message", (message) => {

        if (!socket.roomId) return;

        io.to(socket.roomId).emit("chat-message", {

            sender: socket.userName,

            message: message

        });

    });

    // ===========================
    // Screen Share
    // ===========================

    socket.on("screen-share", (data) => {

        socket.to(socket.roomId).emit("screen-share", data);

    });

    // ===========================
    // Mute
    // ===========================

    socket.on("mute", () => {

        socket.to(socket.roomId).emit("mute", socket.id);

    });

    socket.on("unmute", () => {

        socket.to(socket.roomId).emit("unmute", socket.id);

    });

    // ===========================
    // Camera
    // ===========================

    socket.on("camera-off", () => {

        socket.to(socket.roomId).emit("camera-off", socket.id);

    });

    socket.on("camera-on", () => {

        socket.to(socket.roomId).emit("camera-on", socket.id);

    });

    // ===========================
    // Disconnect
    // ===========================

    socket.on("disconnect", () => {

        if (!socket.roomId) return;

        if (rooms[socket.roomId]) {

            rooms[socket.roomId] = rooms[socket.roomId].filter(

                user => user.id !== socket.id

            );

            io.to(socket.roomId).emit(

                "participants",

                rooms[socket.roomId]

            );

            socket.to(socket.roomId).emit(

                "user-left",

                socket.id

            );

            if (rooms[socket.roomId].length === 0) {

                delete rooms[socket.roomId];

            }

        }

        console.log("User Left:", socket.id);

    });

});

// ===========================
// Server
// ===========================

const PORT = process.env.PORT || 3000;

server.listen(PORT, () => {

    console.log("🚀 Server Running on Port", PORT);

});