function generateRoom(){

return "CONF-"+Math.floor(Math.random()*900000+100000);

}

document.getElementById("createMeeting").onclick=function(){

const host=document.getElementById("hostName").value.trim();

const meeting=document.getElementById("meetingName").value.trim();

const type=document.getElementById("meetingType").value;

if(host===""){

alert("Enter your name");

return;

}

if(meeting===""){

alert("Enter meeting name");

return;

}

const room=generateRoom();

window.location=
`room.html?room=${encodeURIComponent(room)}&host=${encodeURIComponent(host)}&meeting=${encodeURIComponent(meeting)}&type=${encodeURIComponent(type)}`;

};

document.getElementById("joinMeeting").onclick=function(){

const name=document.getElementById("joinName").value.trim();

const room=document.getElementById("roomCode").value.trim();

if(name===""){

alert("Enter your name");

return;

}

if(room===""){

alert("Enter room code");

return;

}

window.location=
`room.html?room=${encodeURIComponent(room)}&host=${encodeURIComponent(name)}&meeting=Joined%20Meeting&type=Participant`;

};