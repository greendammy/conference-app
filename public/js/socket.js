const socket = io("http://localhost:3000");

// Someone joined the room
socket.on("user-joined", async (userId) => {

    console.log("New user joined:", userId);

    await createOffer();

});