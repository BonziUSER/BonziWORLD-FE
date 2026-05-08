var io = require("socket.io-client")
var fs = require('fs');

console.log("AutoMod started.");
var Socketmod = io("http://localhost:2095")
Socketmod.emit('login',{name:'AutoMod'})
Socketmod.on('reconnected',reconnected)
var reconnected = function(){
    var Socketmod = io("http://localhost:2095")
    Socketmod.emit('login',{name:'AutoMod'})
    Socketmod.on('talk',function(data){
        var text = data.text
        if(text.startsWith('m!')){
            text = text.slice(2)
            var cmd = text.split(' ')[0]
            var oth = text.slice(cmd.length+1)
            if(Object.keys(commands).includes(cmd)){
                var command = commands[cmd](oth)
                setTimeout(function(){
                    Socketmod.emit('talk',{text:command})
                },100)
            }
        }
    })
    Socketmod.on('reconnected',reconnected)
}
setTimeout(function(){Socketmod.emit('command',{list:['color','purple_vines']})}, 1000)
setTimeout(function(){Socketmod.emit('text',{text:"AutoMod - the word filtering bot. I will alert if there's a bad word on it."})}, 2000)
var commands = {
    help:function(){
        return "I'm only alerting some users who swear at the room, so that's why."
    }
}
Socketmod.on('talk',function(data){
    var text = data.text
    if(text.startsWith('d!')){
        text = text.slice(2)
        var cmd = text.split(' ')[0]
        var oth = text.slice(cmd.length+1)
        if(Object.keys(commands).includes(cmd)){
            var command = commands[cmd](oth)
            setTimeout(function(){
                Socketmod.emit('talk',{text:command})
            },100)
        }
    }
});
setInterval(function(){
if(Socketmod.connected==false) {
	console.log("Something is wrong. Restarting the server-side.")
	setTimeout(function(){process.exit()}, 1000)
}
}, 3000);