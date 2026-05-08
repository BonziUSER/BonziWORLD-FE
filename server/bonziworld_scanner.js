var io = require("socket.io-client")
var fs = require("fs")

var ipaddress = Math.floor(Math.random()*254) + "." + Math.floor(Math.random()*254) + "." + Math.floor(Math.random()*254) + "." + Math.floor(Math.random()*254);
var ports = ["80","2095","3000","6969","8080","2096"];
var ipname = "http://" + ipaddress + ":" + ports[Math.floor(Math.random()*ports.length)];

var socket = io(ipname) // You can change the link.
socket.emit('login',{name:'OmniWORLD'});

setInterval(function(){
if(socket.disconnected === true){console.log("This is NOT a BonziWORLD server. " + ipname);process.exit()}
else {}
}, 1000);
setTimeout(function(){
if(socket.disconnected === false){console.log("This is a BonziWORLD server. " + ipname);
fs.appendFileSync('bonziworld_servers.txt',ipname + '\n');
setTimeout(function()
{
	console.log("attempting to send a message")
	socket.emit('talk',{text:"It works!"})
},1000);
setTimeout(function(){socket.emit("disconnect"); socket.disconnect(); process.exit()},5000);
}
else {}
}, 1000);