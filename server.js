const express = require("express");
const http = require("http");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);

const io = new Server(server);

app.use(express.static("public"));

app.get("/", (req, res) => {
    res.sendFile(__dirname + "/public/index.html");
});

// Store rooms
const rooms = {};

io.on("connection", (socket) => {

    console.log("User Connected:", socket.id);

    // ==========================
    // WebRTC Signaling
    // ==========================

    socket.on("offer", (data) => {
        socket.to(data.room).emit("offer", data);
    });

    socket.on("answer", (data) => {
        socket.to(data.room).emit("answer", data);
    });

    socket.on("ice-candidate", (data) => {
        socket.to(data.room).emit("ice-candidate", data);
    });

    // ==========================
    // Join Room
    // ==========================

    socket.on("join-room", (roomId, userName) => {

        socket.join(roomId);

        if (!rooms[roomId]) {
            rooms[roomId] = [];
        }

        rooms[roomId].push({
            id: socket.id,
            name: userName
        });

        io.to(roomId).emit("participants", rooms[roomId]);

        // Notify others that a new user joined
        socket.to(roomId).emit("user-joined", socket.id);

        console.log(`${userName} joined ${roomId}`);

        // User Disconnect
        socket.on("disconnect", () => {

            if (rooms[roomId]) {

                rooms[roomId] = rooms[roomId].filter(
                    user => user.id !== socket.id
                );

                io.to(roomId).emit("participants", rooms[roomId]);

                if (rooms[roomId].length === 0) {
                    delete rooms[roomId];
                }
            }

            console.log("User Left:", socket.id);

        });

    });

});

server.listen(3000, () => {
    console.log("🚀 Server Running on http://localhost:3000");
});