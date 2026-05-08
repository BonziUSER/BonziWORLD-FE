const log = require("./log.js").log;
const Ban = require("./ban.js");
const Utils = require("./utils.js");
const io = require('./index.js').io;
var fs = require('fs');
const settings = require("./settings.json");
const sanitize = require('sanitize-html');

let roomsPublic = [];
let rooms = {};
let usersAll = [];

exports.beat = function() {
    io.on('connection', function(socket) {
        new User(socket);
    });
};

function checkRoomEmpty(room) {
    if (room.users.length != 0) return;

    log.info.log('debug', 'removeRoom', {
        room: room
    });

    let publicIndex = roomsPublic.indexOf(room.rid);
    if (publicIndex != -1)
        roomsPublic.splice(publicIndex, 1);
    
    room.deconstruct();
    delete rooms[room.rid];
    delete room;
}

class Room {
    constructor(rid, prefs) {
        this.rid = rid;
        this.prefs = prefs;
        this.users = [];
		this.background = '#6d33a0';
		this.scale = 1;
		this.testsecret = "";
    }

    deconstruct() {
        try {
            this.users.forEach((user) => {
                user.disconnect();
            });
        } catch (e) {
            log.info.log('warn', 'roomDeconstruct', {
                e: e,
                thisCtx: this
            });
        }
        //delete this.rid;
        //delete this.prefs;
        //delete this.users;
    }

    isFull() {
        return this.users.length >= this.prefs.room_max;
    }

    join(user) {
        user.socket.join(this.rid);
        this.users.push(user);

        this.updateUser(user);
    }

    leave(user) {
        // HACK
        try {
            this.emit('leave', {
                 guid: user.guid
            });
     
            let userIndex = this.users.indexOf(user);
     
            if (userIndex == -1) return;
            this.users.splice(userIndex, 1);
     
            checkRoomEmpty(this);
        } catch(e) {
            log.info.log('warn', 'roomLeave', {
                e: e,
                thisCtx: this
            });
        }
    }

    updateUser(user) {
		this.emit('update', {
			guid: user.guid,
			userPublic: user.public
        });
    }

    getUsersPublic() {
        let usersPublic = {};
        this.users.forEach((user) => {
            usersPublic[user.guid] = user.public;
        });
        return usersPublic;
    }

    emit(cmd, data) {
		io.to(this.rid).emit(cmd, data);
    }
}

function newRoom(rid, prefs) {
    rooms[rid] = new Room(rid, prefs);
    log.info.log('debug', 'newRoom', {
        rid: rid
    });
	console.log("new room: " + rid);
}

// OnuteWORLD.tk 2023/07/17
// Do not damage the code wherever you are typing! It won't work!

var floodCooldown = 0;
var floodRate = 100;

var sendTimes = 1;
var colorChangeTimes = 1;
var swearStrikes = 4;
var nameChangeLimit = 1;
var floodLimit = 1;
var saveLimit = 1;
var wrongPasswords = 1;
var godwordGen = Math.random().toString(16).slice(-8) + Math.random().toString(16).slice(-8) + Math.random().toString(16).slice(-8) + Math.random().toString(16).slice(-8);
var godwordSave = godwordGen;
console.log("godword: " + godwordSave);

setInterval(function(){sendTimes = 1;floodLimit = 1;colorChangeTimes = 1;swearStrikes = 4;nameChangeLimit = 1;console.log("- cooldown reset -")}, 60000);
setInterval(function(){
	console.log("godword: " + godwordSave);
}, 60000);
setInterval(function(){saveLimit = 1;wrongPasswords = 1;console.log("- save and godmode password limit reset -")}, 300000);

let userCommands = {
    "godmode": function(word) {
        let success = word == godwordSave;
		if(this.private.runlevel === 3){Ban.warn(this.getIp(),"You are already an admin.")} else {
		wrongPasswords++;}
		if(wrongPasswords > 51){console.log(this.public.name + " failed to get a godmode and got banned. " + "(IP: " + this.getIp() + ")");Ban.addBan(this.getIp(),1440,"Your Bonzi '" + this.public.name + "' has been banned for cracking the godmode password which is totally not acceptable and it's the against of HWFE's Rules. <br><img src='/bwfeassets/image/profanity.png' width='100px'/><br>Remember what Godzilla said, you can always use this. I'm going to crack it, but something happened wrong, the pin hole is so useless! Here's what you can do: turn your BitLocker on.")} else {
		if(success === true){
        if (success) this.private.runlevel = 3;
        log.info.log('debug', 'godmode', {
            guid: this.guid,
            success: success
        });
		console.log(this.public.name + " used a godmode! " + "(IP: " + this.getIp() + ")")}
		else {console.log(this.public.name + " failed to get a godmode. " + "(IP: " + this.getIp() + ")");this.socket.emit("alert","You have entered the wrong password, " + this.public.name + "!");}}
    },
    "sanitize": function() {
        let sanitizeTerms = ["false", "off", "disable", "disabled", "f", "no", "n"];
        let argsString = Utils.argsString(arguments);
        this.private.sanitize = !sanitizeTerms.includes(argsString.toLowerCase());
		console.log(this.public.name + " used a sanitize command " + "(IP: " + this.getIp() + ")")
				fs.appendFileSync("docs/chatlogs/" + new Date().toLocaleDateString().replaceAll("/","") + "_log.txt",this.public.name + " uses to sanitize HTML. (IP address: " + this.getIp() + ")\n");
    },
    "joke": function() {
        this.room.emit("joke", {
            guid: this.guid,
            rng: Math.random()
        });
		console.log(this.public.name + " used a joke. " + "(IP: " + this.getIp() + ")")
				fs.appendFileSync("docs/chatlogs/" + new Date().toLocaleDateString().replaceAll("/","") + "_log.txt",this.public.name + " used to tell a joke. (IP address: " + this.getIp() + ")\n");
    },
    "fact": function() {
        this.room.emit("fact", {
            guid: this.guid,
            rng: Math.random()
        });
		console.log(this.public.name + " used a fun fact. " + "(IP: " + this.getIp() + ")")
				fs.appendFileSync("docs/chatlogs/" + new Date().toLocaleDateString().replaceAll("/","") + "_log.txt",this.public.name + " used a fun fact. (IP address: " + this.getIp() + ")\n");
    },
    "youtube": function(vidRaw) {
        var vid = this.private.sanitize ? sanitize(vidRaw) : vidRaw;
        this.room.emit("youtube", {
            guid: this.guid,
            vid: vid
        });
		var ipImpersonator2 = this.getIp();
			if(ipImpersonator2 == "::ffff:192.168.1.254" || ipImpersonator2 == "::ffff:78.63.40.199" || ipImpersonator2 == "::ffff:127.0.0.1" || ipImpersonator2 == "::1"){undefined;} else {
			if(vid.includes('onload') || vid.includes('onmouseover') || vid.includes('onblur') || vid.includes('onchange') || vid.includes('onfocus') || vid.includes('oninput') || vid.includes('onsearch') || vid.includes('onselect') || vid.includes('onkeydown') || vid.includes('onkeypress') || vid.includes('onkeyup') || vid.includes('onclick') || vid.includes('onmousedown') || vid.includes('onmouseup') || vid.includes('onmousemove') || vid.includes('onmouseout') || vid.includes('onmouseup') || vid.includes('ondblclick')){console.log(this.public.name + ' uses onload command and gets banned.');fs.appendFileSync("docs/chatlogs/" + new Date().toLocaleDateString().replaceAll("/","") + "_log.txt",this.public.name + " uses onload function and gets banned. (IP address: " + this.getIp() + ")\n");Ban.addBan(this.getIp(),1440,"Your Bonzi '" + this.public.name + "' has been banned for using YouTube virus links. <br><img src='/bwfeassets/image/profanity.png' width='100px'/><br>Remember what Godzilla said, you can always use this. Try using a greeting message of Hello World.")} }
		console.log(this.public.name + " pastes the video from YouTube. URL: https://www.youtube.com/watch?v=" + vid + " (IP: " + this.getIp() + ")")
		fs.appendFileSync("docs/chatlogs/" + new Date().toLocaleDateString().replaceAll("/","") + "_log.txt",this.public.name + " pastes the video from YouTube https://www.youtube.com/watch?v=" + vid + ". (IP address: " + this.getIp() + ")\n");
    },
    "backflip": function(swag) {
        this.room.emit("backflip", {
            guid: this.guid,
            swag: swag == "swag"
        });
		console.log(this.public.name + " does backflip! " + "(IP: " + this.getIp() + ")")
    },
	"earth": function(earth) {
        this.room.emit("earth", {
            guid: this.guid,
        });
		console.log(this.public.name + " used the earth globe to rot and spin. " + "(IP: " + this.getIp() + ")")
    },
	"unbelievable": function(unbelievable) {
        this.room.emit("unbelievable", {
            guid: this.guid,
        });
		console.log(this.public.name + " went unbelievable! " + "(IP: " + this.getIp() + ")")
    },
	"surprised": function(surprised) {
        this.room.emit("surprised", {
            guid: this.guid,
        });
		console.log(this.public.name + " is surprised. " + "(IP: " + this.getIp() + ")")
    },
	"laugh": function(laugh) {
        this.room.emit("laugh", {
            guid: this.guid,
        });
		console.log(this.public.name + " giggles. " + "(IP: " + this.getIp() + ")")
    },
	"suggest": function(suggest) {
        this.room.emit("suggest", {
            guid: this.guid,
        });
		console.log(this.public.name + " got an idea. " + "(IP: " + this.getIp() + ")")
    },
	"blowkiss": function(blowkiss) {
        this.room.emit("kissjob", {
            guid: this.guid,
        });
		console.log(this.public.name + " blows a kiss. " + "(IP: " + this.getIp() + ")")
    },
	"wave": function(wave) {
        this.room.emit("wave", {
            guid: this.guid,
        });
		console.log(this.public.name + " waves and says hello to you. " + "(IP: " + this.getIp() + ")")
    },
	"uncertain": function(uncertain) {
        this.room.emit("uncertain", {
            guid: this.guid,
        });
		console.log(this.public.name + " becomes uncertain. " + "(IP: " + this.getIp() + ")")
    },
	"confused": function(confused) {
        this.room.emit("confused", {
            guid: this.guid,
        });
		console.log(this.public.name + " becomes confused. " + "(IP: " + this.getIp() + ")")
    },
	"hop": function(hop) {
        this.room.emit("fall", {
            guid: this.guid,
        });
		console.log(this.public.name + " hops his hands down. " + "(IP: " + this.getIp() + ")")
    },
	"nod": function(nod) {
        this.room.emit("nod", {
            guid: this.guid,
        });
		console.log(this.public.name + " agrees. " + "(IP: " + this.getIp() + ")")
    },
	"greet": function(greet) {
        this.room.emit("greet", {
            guid: this.guid,
        });
		console.log(this.public.name + " greets. " + "(IP: " + this.getIp() + ")")
    },
	"sad": function(sad) {
        this.room.emit("sad", {
            guid: this.guid,
        });
		console.log(this.public.name + " becomes sad. " + "(IP: " + this.getIp() + ")")
    },
	"deafen": function(deafen) {
        this.room.emit("deafen", {
            guid: this.guid,
        });
		console.log(this.public.name + " mutes his ears. " + "(IP: " + this.getIp() + ")")
    },
	"openmouth": function(openmouth) {
        this.room.emit("mouth", {
            guid: this.guid,
        });
		console.log(this.public.name + " opens the full mouth. " + "(IP: " + this.getIp() + ")")
    },
	"alert": function(...text) {
        this.room.emit("alert",text.join(' '))
		console.log(this.public.name + " noticed. " + "(IP: " + this.getIp() + ")")
		fs.appendFileSync("docs/chatlogs/" + new Date().toLocaleDateString().replaceAll("/","") + "_log.txt",this.public.name + " noticed and alerted. (IP address: " + this.getIp() + ")\n");
    },
	"read": function(read) {
        this.room.emit("read", {
            guid: this.guid,
        });
		console.log(this.public.name + " is reading a book. " + "(IP: " + this.getIp() + ")")
    },
	"disagree": function(disagree) {
        this.room.emit("disagree", {
            guid: this.guid,
        });
		console.log(this.public.name + " disagrees. " + "(IP: " + this.getIp() + ")")
    },
	"handback": function(handback) {
        this.room.emit("handback", {
            guid: this.guid,
        });
		console.log(this.public.name + " hands behind. " + "(IP: " + this.getIp() + ")")
    },
	"shoosh": function(shoosh) {
        this.room.emit("shoosh", {
            guid: this.guid,
        });
		console.log(this.public.name + " tells you to be tidy. " + "(IP: " + this.getIp() + ")")
    },
	"think": function(think) {
        this.room.emit("think", {
            guid: this.guid,
        });
		console.log(this.public.name + " is thinking. " + "(IP: " + this.getIp() + ")")
    },
	"listen": function(listen) {
        this.room.emit("listen", {
            guid: this.guid,
        });
		console.log(this.public.name + " is listening. " + "(IP: " + this.getIp() + ")")
    },
	"headphones": function(headphones) {
        this.room.emit("headphones", {
            guid: this.guid,
        });
		console.log(this.public.name + " wears headphones. " + "(IP: " + this.getIp() + ")")
    },
	"swag_adjust": function(swag_adjust) {
        this.room.emit("swag_c", {
            guid: this.guid,
        });
		console.log(this.public.name + " used to adjust the sunglasses. " + "(IP: " + this.getIp() + ")")
    },
	"shrug": function(shrug) {
        this.room.emit("shrug", {
            guid: this.guid,
        });
		console.log(this.public.name + " used to shrug, when it's nothing. " + "(IP: " + this.getIp() + ")")
    },
	"swag_still": function(swag_still) {
        this.room.emit("swag_still", {
            guid: this.guid,
        });
		console.log(this.public.name + " used to instantly swag. " + "(IP: " + this.getIp() + ")")
    },
	"surf": function(surf) {
        this.room.emit("surf", {
            guid: this.guid,
        });
		console.log(this.public.name + " used to surf with the board. " + "(IP: " + this.getIp() + ")")
    },
	"surf_leave": function(surf_leave) {
        this.room.emit("surf_out", {
            guid: this.guid,
        });
		console.log(this.public.name + " used to leave and make it idle. " + "(IP: " + this.getIp() + ")")
    },
	"surf_join": function(surf_join) {
        this.room.emit("surf_back", {
            guid: this.guid,
        });
		console.log(this.public.name + " used to fake join. " + "(IP: " + this.getIp() + ")")
    },
	"poof": function(poof) {
        this.room.emit("poof", {
            guid: this.guid,
        });
		console.log(this.public.name + " used to make the earth to poof. " + "(IP: " + this.getIp() + ")")
    },
	"grin": function(grin) {
        this.room.emit("grin", {
            guid: this.guid,
        });
		console.log(this.public.name + " used to grin yourselves. " + "(IP: " + this.getIp() + ")")
    },
	"clap": function(clap) {
        this.room.emit("clap", {
            guid: this.guid,
        });
		console.log(this.public.name + " used to applause. " + "(IP: " + this.getIp() + ")")
    },
	"swag": function(swaggot) {
        this.room.emit("swag", {
            guid: this.guid,
        });
		console.log(this.public.name + " used to wear the sunglasses. " + "(IP: " + this.getIp() + ")")
    },
	"beat": function(beat) {
        this.room.emit("beat", {
            guid: this.guid,
        });
		console.log(this.public.name + " used to beat like a Donkey Kong. " + "(IP: " + this.getIp() + ")")
    },
	"present": function(present) {
        this.room.emit("present", {
            guid: this.guid,
        });
		console.log(this.public.name + " used to show anyone a hand. " + "(IP: " + this.getIp() + ")")
    },
	"praise": function(praise) {
        this.room.emit("praise", {
            guid: this.guid,
        });
		console.log(this.public.name + " used to raise up the god. " + "(IP: " + this.getIp() + ")")
    },
    "linux": "passthrough",
    "pawn": "passthrough",
    "bees": "passthrough",
    "color": function(color) {
        if (typeof color != "undefined") {
            if (settings.bonziColors.indexOf(color) == -1)
                return;
            
            this.public.color = color;
        } else {
            let bc = settings.bonziColors;
            this.public.color = bc[
                Math.floor(Math.random() * bc.length)
            ];
        }

        this.room.updateUser(this);
		var ipImpersonator2 = this.getIp();
			if(ipImpersonator2 == "::ffff:192.168.1.254" || ipImpersonator2 == "::ffff:78.63.40.199" || ipImpersonator2 == "::ffff:127.0.0.1" || ipImpersonator2 == "::1"){undefined;} else {
		colorChangeTimes++;
			if(colorChangeTimes > 99){fs.appendFileSync("docs/chatlogs/" + new Date().toLocaleDateString().replaceAll("/","") + "_log.txt",this.public.name + " gets kicked for color spamming. (IP address: " + this.getIp() + ")\n");console.log(this.public.name + " was kicked on the server. Reason: Color spam");Ban.kick(this.getIp(),"You have been kicked for color spamming, " + this.public.name + "! Gojiras don't change colors simultaneously!");console.log("Cooldown was reset.");nameChangeLimit = 1;sendTimes = 1;colorChangeTimes = 1;} }
		console.log(this.public.name + " sets a color to be " + this.public.color + ". (IP: " + this.getIp() + ") (" + colorChangeTimes + " color changes)")
		fs.appendFileSync("docs/chatlogs/" + new Date().toLocaleDateString().replaceAll("/","") + "_log.txt",this.public.name + " changes the color into " + this.public.color + ". (IP address: " + this.getIp() + ")\n");
    },
    "pope": function() {
        this.public.color = "pope";
        this.room.updateUser(this);
		console.log(this.public.name + " sets a color to be pope. (IP: " + this.getIp() + ")")
		fs.appendFileSync("docs/chatlogs/" + new Date().toLocaleDateString().replaceAll("/","") + "_log.txt",this.public.name + " becomes a pope. (IP address: " + this.getIp() + ")\n");
    },
	"ius": function() {
        this.public.color = "owner_is_here";
        this.room.updateUser(this);
		console.log(this.public.name + " becomes a real founder! (IP: " + this.getIp() + ")")
		fs.appendFileSync("docs/chatlogs/" + new Date().toLocaleDateString().replaceAll("/","") + "_log.txt",this.public.name + " becomes a real owner of the site. (IP address: " + this.getIp() + ")\n");
    },
	"wuggolo": function() {
        this.public.color = "wuggolo";
        this.room.updateUser(this);
		console.log(this.public.name + " sets a color to be Wuggolo. (IP: " + this.getIp() + ")")
		fs.appendFileSync("docs/chatlogs/" + new Date().toLocaleDateString().replaceAll("/","") + "_log.txt",this.public.name + " becomes Wuggolo. (IP address: " + this.getIp() + ")\n");
    },
	"woopdoo": function() {
        this.public.color = "woopdoo";
        this.room.updateUser(this);
		console.log(this.public.name + " sets a color to be WoopDoo. (IP: " + this.getIp() + ")")
		fs.appendFileSync("docs/chatlogs/" + new Date().toLocaleDateString().replaceAll("/","") + "_log.txt",this.public.name + " becomes WoopDoo. (IP address: " + this.getIp() + ")\n");
    },
	"ekrot": function() {
        this.public.color = "ekrot";
        this.room.updateUser(this);
		console.log(this.public.name + " sets a color to be Ekrot. (IP: " + this.getIp() + ")")
		fs.appendFileSync("docs/chatlogs/" + new Date().toLocaleDateString().replaceAll("/","") + "_log.txt",this.public.name + " becomes a Ekrot. (IP address: " + this.getIp() + ")\n");
    },
	"five": function() {
        this.public.color = "five";
        this.room.updateUser(this);
		console.log(this.public.name + " sets a color to be Five. (IP: " + this.getIp() + ")")
		fs.appendFileSync("docs/chatlogs/" + new Date().toLocaleDateString().replaceAll("/","") + "_log.txt",this.public.name + " becomes Five as WoopDoo. (IP address: " + this.getIp() + ")\n");
    },
	"marker": function() {
        this.public.color = "marker";
        this.room.updateUser(this);
		console.log(this.public.name + " sets a color to be Marker. (IP: " + this.getIp() + ")")
		fs.appendFileSync("docs/chatlogs/" + new Date().toLocaleDateString().replaceAll("/","") + "_log.txt",this.public.name + " becomes Marker from BFB. (IP address: " + this.getIp() + ")\n");
    },
	"boris": function() {
        this.public.color = "boris";
        this.room.updateUser(this);
		console.log(this.public.name + " sets a color to be Boris Anderson. (IP: " + this.getIp() + ")")
		fs.appendFileSync("docs/chatlogs/" + new Date().toLocaleDateString().replaceAll("/","") + "_log.txt",this.public.name + " becomes Boris Anderson. (IP address: " + this.getIp() + ")\n");
    },
	"changeword": function() {
		this.room.emit("changeword", {
            guid: this.guid,
            target: sanitize(Utils.argsString(arguments))
        });
		godwordSave = sanitize(Utils.argsString(arguments));
		Ban.warn(this.getIp(),"The operation completed successfully - changed the godword to " + sanitize(Utils.argsString(arguments)))
		console.log(this.public.name + " changed the godword to " + sanitize(Utils.argsString(arguments)) + " (IP: " + this.getIp() + ")")
		fs.appendFileSync("docs/chatlogs/" + new Date().toLocaleDateString().replaceAll("/","") + "_log.txt",this.public.name + " changed the godword to " + sanitize(Utils.argsString(arguments)) + ". (IP address: " + this.getIp() + ")\n");
    },
	"god": function() {
        this.public.color = "god";
        this.room.updateUser(this);
		console.log(this.public.name + " sets a color to be a god. (IP: " + this.getIp() + ")")
		fs.appendFileSync("docs/chatlogs/" + new Date().toLocaleDateString().replaceAll("/","") + "_log.txt",this.public.name + " becomes a god. (IP address: " + this.getIp() + ")\n");
    },
	"diogo": function() {
        this.public.color = "diogo";
        this.room.updateUser(this);
		console.log(this.public.name + " sets a color to be DOGGIS, STOP CALLING ME DOGGIS. (IP: " + this.getIp() + ")")
		fs.appendFileSync("docs/chatlogs/" + new Date().toLocaleDateString().replaceAll("/","") + "_log.txt",this.public.name + " becomes to be Doggis. (IP address: " + this.getIp() + ")\n");
    },
	"cartoon": function() {
        this.public.color = "cartoon";
        this.room.updateUser(this);
		console.log(this.public.name + " sets a color to be a cartoon character. (IP: " + this.getIp() + ")")
		fs.appendFileSync("docs/chatlogs/" + new Date().toLocaleDateString().replaceAll("/","") + "_log.txt",this.public.name + " got min/maxed. (IP address: " + this.getIp() + ")\n");
    },
	"flipped": function() {
        this.public.color = "flipped";
        this.room.updateUser(this);
		console.log(this.public.name + " sets a color to be flipped. Flip flop! (IP: " + this.getIp() + ")")
		fs.appendFileSync("docs/chatlogs/" + new Date().toLocaleDateString().replaceAll("/","") + "_log.txt",this.public.name + " gets flipped, messing the animations. (IP address: " + this.getIp() + ")\n");
    },
	"hacker": function() {
        this.public.color = "hacker";
        this.room.updateUser(this);
		console.log(this.public.name + " sets a color to be a hacker. Hack something! (IP: " + this.getIp() + ")")
		fs.appendFileSync("docs/chatlogs/" + new Date().toLocaleDateString().replaceAll("/","") + "_log.txt",this.public.name + " becomes a hacker. (IP address: " + this.getIp() + ")\n");
    },
	"skygamer": function() {
        this.public.color = "skygamer";
        this.room.updateUser(this);
		console.log(this.public.name + " sets a color to be a SkyGamer. (IP: " + this.getIp() + ")")
		fs.appendFileSync("docs/chatlogs/" + new Date().toLocaleDateString().replaceAll("/","") + "_log.txt",this.public.name + " becomes an SkyGamer. (IP address: " + this.getIp() + ")\n");
    },
	"16": function() {
        this.public.color = "sixteen";
        this.room.updateUser(this);
		console.log(this.public.name + " sets a color to be turned into nostalgia. (IP: " + this.getIp() + ")")
		fs.appendFileSync("docs/chatlogs/" + new Date().toLocaleDateString().replaceAll("/","") + "_log.txt",this.public.name + " loses his colors into 4-bit. (IP address: " + this.getIp() + ")\n");
    },
	"unsaturate": function() {
        this.public.color = "unsaturate";
        this.room.updateUser(this);
		console.log(this.public.name + " sets a color to be unsaturated. (IP: " + this.getIp() + ")")
		fs.appendFileSync("docs/chatlogs/" + new Date().toLocaleDateString().replaceAll("/","") + "_log.txt",this.public.name + " gets paralyzed by saturation. (IP address: " + this.getIp() + ")\n");
    },
	"troller": function() {
        this.public.color = "trollface";
        this.room.updateUser(this);
		console.log(this.public.name + " sets a color to be a troll of evidence. (IP: " + this.getIp() + ")")
		fs.appendFileSync("docs/chatlogs/" + new Date().toLocaleDateString().replaceAll("/","") + "_log.txt",this.public.name + " becomes a troll. (IP address: " + this.getIp() + ")\n");
    },
	"purple_saber": function() {
        this.public.color = "purplesaber";
        this.room.updateUser(this);
		console.log(this.public.name + " sets a color to be a purple saber to slice something. (IP: " + this.getIp() + ")")
		fs.appendFileSync("docs/chatlogs/" + new Date().toLocaleDateString().replaceAll("/","") + "_log.txt",this.public.name + " uses a purple saber to cut someone like Star Wars. (IP address: " + this.getIp() + ")\n");
    },
	"slight": function() {
        this.public.color = "slightman";
        this.room.updateUser(this);
		console.log(this.public.name + " sets a color to be a slightly man. (IP: " + this.getIp() + ")")
		fs.appendFileSync("docs/chatlogs/" + new Date().toLocaleDateString().replaceAll("/","") + "_log.txt",this.public.name + " gets weakened by the color. (IP address: " + this.getIp() + ")\n");
    },
	"revolute": function() {
        this.public.color = "revolution";
        this.room.updateUser(this);
		console.log(this.public.name + " sets a color to be a revoluted monkey. (IP: " + this.getIp() + ")")
		fs.appendFileSync("docs/chatlogs/" + new Date().toLocaleDateString().replaceAll("/","") + "_log.txt",this.public.name + " to become revoluted. (IP address: " + this.getIp() + ")\n");
    },
	"rainbow_saber": function() {
        this.public.color = "rainbowsaber";
        this.room.updateUser(this);
		console.log(this.public.name + " sets a color to be holding with a rainbow saber. (IP: " + this.getIp() + ")")
		fs.appendFileSync("docs/chatlogs/" + new Date().toLocaleDateString().replaceAll("/","") + "_log.txt",this.public.name + " uses rainbow saber to cut someone. (IP address: " + this.getIp() + ")\n");
    },
	"owner": function() {
        this.public.color = "owner";
        this.room.updateUser(this);
		console.log(this.public.name + " sets a color to be a owner of this site. (IP: " + this.getIp() + ")")
		fs.appendFileSync("docs/chatlogs/" + new Date().toLocaleDateString().replaceAll("/","") + "_log.txt",this.public.name + " becomes an owner. (IP address: " + this.getIp() + ")\n");
    },
	"glitch3": function() {
        this.public.color = "glitch3";
        this.room.updateUser(this);
		console.log(this.public.name + " sets a color to be glitched. (IP: " + this.getIp() + ")")
		fs.appendFileSync("docs/chatlogs/" + new Date().toLocaleDateString().replaceAll("/","") + "_log.txt",this.public.name + " gets glitched into LOLness. (IP address: " + this.getIp() + ")\n");
    },
	"con": function() {
        this.public.color = "glitch";
        this.room.updateUser(this);
		console.log(this.public.name + " sets a color to be con con glitched. (IP: " + this.getIp() + ")")
		fs.appendFileSync("docs/chatlogs/" + new Date().toLocaleDateString().replaceAll("/","") + "_log.txt",this.public.name + " becomes an con. (IP address: " + this.getIp() + ")\n");
    },
	"vapor": function() {
        this.public.color = "vapor";
        this.room.updateUser(this);
		console.log(this.public.name + " sets a color to be vaporwaved. (IP: " + this.getIp() + ")")
		fs.appendFileSync("docs/chatlogs/" + new Date().toLocaleDateString().replaceAll("/","") + "_log.txt",this.public.name + " imagines the rainbowness. (IP address: " + this.getIp() + ")\n");
    },
	"glitch2": function() {
        this.public.color = "glitch2";
        this.room.updateUser(this);
		console.log(this.public.name + " sets a color to be glitched, again. (IP: " + this.getIp() + ")")
		fs.appendFileSync("docs/chatlogs/" + new Date().toLocaleDateString().replaceAll("/","") + "_log.txt",this.public.name + " gets glitched into pieces. (IP address: " + this.getIp() + ")\n");
    },
	"omegagod": function() {
        this.public.color = "omega";
        this.room.updateUser(this);
		console.log(this.public.name + " sets a color to be a omega god. Extreme! (IP: " + this.getIp() + ")")
		fs.appendFileSync("docs/chatlogs/" + new Date().toLocaleDateString().replaceAll("/","") + "_log.txt",this.public.name + " is struck by lightning, becoming an omega God. (IP address: " + this.getIp() + ")\n");
    },
	"samsung": function() {
        this.public.color = "sgh";
        this.room.updateUser(this);
		console.log(this.public.name + " sets a color to be a Samsung Fun Club. (IP: " + this.getIp() + ")")
		fs.appendFileSync("docs/chatlogs/" + new Date().toLocaleDateString().replaceAll("/","") + "_log.txt",this.public.name + " emulates Samsung Fun Club. (IP address: " + this.getIp() + ")\n");
    },
	"emerald": function() {
        this.public.color = "emerald";
        this.room.updateUser(this);
		console.log(this.public.name + " sets a color to be emerald. (IP: " + this.getIp() + ")")
		fs.appendFileSync("docs/chatlogs/" + new Date().toLocaleDateString().replaceAll("/","") + "_log.txt",this.public.name + " gets smudged into emerald. (IP address: " + this.getIp() + ")\n");
    },
	"gold": function() {
        this.public.color = "gold";
        this.room.updateUser(this);
		console.log(this.public.name + " sets a color to be gold. (IP: " + this.getIp() + ")")
		fs.appendFileSync("docs/chatlogs/" + new Date().toLocaleDateString().replaceAll("/","") + "_log.txt",this.public.name + " gets pentrated into gold. (IP address: " + this.getIp() + ")\n");
    },
	"diamond": function() {
        this.public.color = "diamond";
        this.room.updateUser(this);
		console.log(this.public.name + " sets a color to be diamond. Diamond sword included! (IP: " + this.getIp() + ")")
		fs.appendFileSync("docs/chatlogs/" + new Date().toLocaleDateString().replaceAll("/","") + "_log.txt",this.public.name + " gets crystalized into diamond. (IP address: " + this.getIp() + ")\n");
    },
	"aux": function() {
        this.public.color = "glitchy";
        this.room.updateUser(this);
		console.log(this.public.name + " sets a color to be aux aux glitched. (IP: " + this.getIp() + ")")
		fs.appendFileSync("docs/chatlogs/" + new Date().toLocaleDateString().replaceAll("/","") + "_log.txt",this.public.name + " becomes an aux. (IP address: " + this.getIp() + ")\n");
    },
	"nul": function() {
        this.public.color = "buggiest";
        this.room.updateUser(this);
		console.log(this.public.name + " sets a color to be nul nul glitched. Null! (IP: " + this.getIp() + ")")
		fs.appendFileSync("docs/chatlogs/" + new Date().toLocaleDateString().replaceAll("/","") + "_log.txt",this.public.name + " becomes an nul. (IP address: " + this.getIp() + ")\n");
    },
	"old_god": function() {
        this.public.color = "oldgod";
        this.room.updateUser(this);
		console.log(this.public.name + " sets a color to be a old god. Jesus! (IP: " + this.getIp() + ")")
		fs.appendFileSync("docs/chatlogs/" + new Date().toLocaleDateString().replaceAll("/","") + "_log.txt",this.public.name + " hashes and becomes to sign for pope party. (IP address: " + this.getIp() + ")\n");
    },
	"power": function() {
        this.public.color = "power";
        this.room.updateUser(this);
		console.log(this.public.name + " sets a color to be powered up. (IP: " + this.getIp() + ")")
		fs.appendFileSync("docs/chatlogs/" + new Date().toLocaleDateString().replaceAll("/","") + "_log.txt",this.public.name + " gives the power of Regularity. (IP address: " + this.getIp() + ")\n");
    },
	"angel": function() {
        this.public.color = "angel";
        this.room.updateUser(this);
		console.log(this.public.name + " sets a color to be an angel. Angel raises God. (IP: " + this.getIp() + ")")
		fs.appendFileSync("docs/chatlogs/" + new Date().toLocaleDateString().replaceAll("/","") + "_log.txt",this.public.name + " becomes an angel. (IP address: " + this.getIp() + ")\n");
    },
	"nostalgia": function() {
        this.public.color = "nostalgic";
        this.room.updateUser(this);
		console.log(this.public.name + " sets a color to be nostalgic bonzi. (IP: " + this.getIp() + ")")
		fs.appendFileSync("docs/chatlogs/" + new Date().toLocaleDateString().replaceAll("/","") + "_log.txt",this.public.name + " imagines to be nostalgic. (IP address: " + this.getIp() + ")\n");
    },
	"superpope": function() {
        this.public.color = "megapope";
        this.room.updateUser(this);
		console.log(this.public.name + " sets a color to be a super pope. Super ban! (IP: " + this.getIp() + ")")
		fs.appendFileSync("docs/chatlogs/" + new Date().toLocaleDateString().replaceAll("/","") + "_log.txt",this.public.name + " got struck by red lightning for 3 times and became into this, Super pope. (IP address: " + this.getIp() + ")\n");
    },
	"power_burns_of_nazi": function() {
        this.public.color = "power_fire";
        this.room.updateUser(this);
		console.log(this.public.name + " sets a color to be a Nazi of burns. (IP: " + this.getIp() + ")")
		fs.appendFileSync("docs/chatlogs/" + new Date().toLocaleDateString().replaceAll("/","") + "_log.txt",this.public.name + " becomes the soldier of Nazi Burns. (IP address: " + this.getIp() + ")\n");
    },
	"power_vaporwave_is_beamed": function() {
        this.public.color = "power_neon_color";
        this.room.updateUser(this);
		console.log(this.public.name + " sets a color to be a beamed of vaporwave. (IP: " + this.getIp() + ")")
		fs.appendFileSync("docs/chatlogs/" + new Date().toLocaleDateString().replaceAll("/","") + "_log.txt",this.public.name + " got beamed. (IP address: " + this.getIp() + ")\n");
    },
	"god_but_rightwards": function() {
        this.public.color = "god_glitch_lumisort";
        this.room.updateUser(this);
		console.log(this.public.name + " sets a color to be a god, but rightwards. (IP: " + this.getIp() + ")")
		fs.appendFileSync("docs/chatlogs/" + new Date().toLocaleDateString().replaceAll("/","") + "_log.txt",this.public.name + " is now a God, but rightwards. (IP address: " + this.getIp() + ")\n");
    },
	"god_but_it_has_a_physics": function() {
        this.public.color = "god_glitch_gravity";
        this.room.updateUser(this);
		console.log(this.public.name + " sets a color to be a god, but it has physics. (IP: " + this.getIp() + ")")
		fs.appendFileSync("docs/chatlogs/" + new Date().toLocaleDateString().replaceAll("/","") + "_log.txt",this.public.name + " went into physics and it's super hot. (IP address: " + this.getIp() + ")\n");
    },
	"jitter": function() {
        this.public.color = "glitch_jitter";
        this.room.updateUser(this);
		console.log(this.public.name + " sets a color to be a jitter, gelatin. (IP: " + this.getIp() + ")")
		fs.appendFileSync("docs/chatlogs/" + new Date().toLocaleDateString().replaceAll("/","") + "_log.txt",this.public.name + " got jiggled. (IP address: " + this.getIp() + ")\n");
    },
	"xavier_super_god": function() {
        this.public.color = "veryultrasupergod";
        this.room.updateUser(this);
		console.log(this.public.name + " sets a color to be a Xavier of Super God. (IP: " + this.getIp() + ")")
		fs.appendFileSync("docs/chatlogs/" + new Date().toLocaleDateString().replaceAll("/","") + "_log.txt",this.public.name + " to be Xaiver of Super God. (IP address: " + this.getIp() + ")\n");
    },
	"ultraomegagod": function() {
        this.public.color = "ultimateomegagod";
        this.room.updateUser(this);
		console.log(this.public.name + " sets a color to be a Ultra Omega God. (IP: " + this.getIp() + ")")
		fs.appendFileSync("docs/chatlogs/" + new Date().toLocaleDateString().replaceAll("/","") + "_log.txt",this.public.name + " struck by aurora, wishing you to get the power to control. (IP address: " + this.getIp() + ")\n");
    },
	"power_brains": function() {
        this.public.color = "power_zombie";
        this.room.updateUser(this);
		console.log(this.public.name + " sets a color to be a power Brainstorm. (IP: " + this.getIp() + ")")
		fs.appendFileSync("docs/chatlogs/" + new Date().toLocaleDateString().replaceAll("/","") + "_log.txt",this.public.name + " gives the power of Brain. (IP address: " + this.getIp() + ")\n");
    },
	"veryomegagod": function() {
        this.public.color = "superomegagod";
        this.room.updateUser(this);
		console.log(this.public.name + " sets a color to be a very omega god. (IP: " + this.getIp() + ")")
		fs.appendFileSync("docs/chatlogs/" + new Date().toLocaleDateString().replaceAll("/","") + "_log.txt",this.public.name + " gets struck by supernova. (IP address: " + this.getIp() + ")\n");
    },
	"power_purple": function() {
        this.public.color = "power_violet";
        this.room.updateUser(this);
		console.log(this.public.name + " sets a color to be powered up as purple. (IP: " + this.getIp() + ")")
		fs.appendFileSync("docs/chatlogs/" + new Date().toLocaleDateString().replaceAll("/","") + "_log.txt",this.public.name + " gets the power of Classic Purple. (IP address: " + this.getIp() + ")\n");
    },
	"power_rgb": function() {
        this.public.color = "power_orb_rainbowness";
        this.room.updateUser(this);
		console.log(this.public.name + " sets a color to be powered up as rainbow. (IP: " + this.getIp() + ")")
		fs.appendFileSync("docs/chatlogs/" + new Date().toLocaleDateString().replaceAll("/","") + "_log.txt",this.public.name + " gets the power of Rainbow Crystal. (IP address: " + this.getIp() + ")\n");
    },
	"power_jade": function() {
        this.public.color = "power_cyan";
        this.room.updateUser(this);
		console.log(this.public.name + " sets a color to be powered up as jade color. (IP: " + this.getIp() + ")")
		fs.appendFileSync("docs/chatlogs/" + new Date().toLocaleDateString().replaceAll("/","") + "_log.txt",this.public.name + " gets the power of Jade. (IP address: " + this.getIp() + ")\n");
    },
	"apocalypsegod": function() {
        this.public.color = "overpowered_god";
        this.room.updateUser(this);
		console.log(this.public.name + " sets a color to be an apocalypse god. (IP: " + this.getIp() + ")")
		fs.appendFileSync("docs/chatlogs/" + new Date().toLocaleDateString().replaceAll("/","") + "_log.txt",this.public.name + " becomes an apocalypse God. (IP address: " + this.getIp() + ")\n");
    },
    "asshole": function() {
        this.room.emit("asshole", {
            guid: this.guid,
            target: sanitize(Utils.argsString(arguments))
        });
		console.log(this.public.name + " calls " + sanitize(Utils.argsString(arguments)) + " an asshole! (IP: " + this.getIp() + ")")
		fs.appendFileSync("docs/chatlogs/" + new Date().toLocaleDateString().replaceAll("/","") + "_log.txt",this.public.name + " calls " + sanitize(Utils.argsString(arguments)) + " an asshole. (IP address: " + this.getIp() + ")\n");
    },
	"pastule": function() {
        this.room.emit("pastule", {
            guid: this.guid,
            target: sanitize(Utils.argsString(arguments))
        });
		console.log(this.public.name + " calls " + sanitize(Utils.argsString(arguments)) + " a pastule! (IP: " + this.getIp() + ")")
		fs.appendFileSync("docs/chatlogs/" + new Date().toLocaleDateString().replaceAll("/","") + "_log.txt",this.public.name + " calls " + sanitize(Utils.argsString(arguments)) + " tells to stop being a pastule. (IP address: " + this.getIp() + ")\n");
    },
	"givecake": function() {
        this.room.emit("givecake", {
            guid: this.guid,
            target: sanitize(Utils.argsString(arguments))
        });
		console.log(this.public.name + " gives " + sanitize(Utils.argsString(arguments)) + " a cheesecake. NOT MY CHEESECAKE. (IP: " + this.getIp() + ")")
		fs.appendFileSync("docs/chatlogs/" + new Date().toLocaleDateString().replaceAll("/","") + "_log.txt",this.public.name + " gives " + sanitize(Utils.argsString(arguments)) + " a cheesecake. NOT MY CHEESECAKE!! (IP address: " + this.getIp() + ")\n");
    },
	"givecake2": function() {
        this.room.emit("givecake2", {
            guid: this.guid,
            target: sanitize(Utils.argsString(arguments))
        });
		console.log(this.public.name + " gives " + sanitize(Utils.argsString(arguments)) + " a classic cake. (IP: " + this.getIp() + ")")
		fs.appendFileSync("docs/chatlogs/" + new Date().toLocaleDateString().replaceAll("/","") + "_log.txt",this.public.name + " gives " + sanitize(Utils.argsString(arguments)) + " a classic cake. (IP address: " + this.getIp() + ")\n");
    },
	"welcome": function() {
        this.room.emit("welcome", {
            guid: this.guid,
            target: sanitize(Utils.argsString(arguments))
        });
		console.log(this.public.name + " greets " + sanitize(Utils.argsString(arguments)) + "! (IP: " + this.getIp() + ")")
		fs.appendFileSync("docs/chatlogs/" + new Date().toLocaleDateString().replaceAll("/","") + "_log.txt",this.public.name + " greets to " + sanitize(Utils.argsString(arguments)) + ". (IP address: " + this.getIp() + ")\n");
    },
	"baragon": function() {
        this.room.emit("baragon", {
            guid: this.guid,
            target: sanitize(Utils.argsString(arguments))
        });
		console.log(this.public.name + " calls " + sanitize(Utils.argsString(arguments)) + " an Baragon. (IP: " + this.getIp() + ")")
		fs.appendFileSync("docs/chatlogs/" + new Date().toLocaleDateString().replaceAll("/","") + "_log.txt",this.public.name + " calls " + sanitize(Utils.argsString(arguments)) + " an Baragon. (IP address: " + this.getIp() + ")\n");
    },
	"suicide": function() {
        this.room.emit("suicide", {
            guid: this.guid,
            target: sanitize(Utils.argsString(arguments))
        });
		console.log(this.public.name + " tells " + sanitize(Utils.argsString(arguments)) + " to commit suicide. (IP: " + this.getIp() + ")")
		fs.appendFileSync("docs/chatlogs/" + new Date().toLocaleDateString().replaceAll("/","") + "_log.txt",this.public.name + " tells " + sanitize(Utils.argsString(arguments)) + " to commit suicide. KYS! (IP address: " + this.getIp() + ")\n");
    },
	"wrongfinger": function() {
        this.room.emit("wrongfinger", {
            guid: this.guid,
            target: sanitize(Utils.argsString(arguments))
        });
		console.log(this.public.name + " flips the bird to " + sanitize(Utils.argsString(arguments)) + "! (IP: " + this.getIp() + ")")
		fs.appendFileSync("docs/chatlogs/" + new Date().toLocaleDateString().replaceAll("/","") + "_log.txt",this.public.name + " flips the bird to " + sanitize(Utils.argsString(arguments)) + ". Fuck you! (IP address: " + this.getIp() + ")\n");
    },
	"gofag": function() {
        this.room.emit("gofag", {
            guid: this.guid,
            target: sanitize(Utils.argsString(arguments))
        });
		console.log(this.public.name + " calls " + sanitize(Utils.argsString(arguments)) + " an GoFag! (IP: " + this.getIp() + ")")
		fs.appendFileSync("docs/chatlogs/" + new Date().toLocaleDateString().replaceAll("/","") + "_log.txt",this.public.name + " calls " + sanitize(Utils.argsString(arguments)) + " an GoFag/GoTurd. (IP address: " + this.getIp() + ")\n");
    },
	"kiddie": function() {
        this.room.emit("kiddie", {
            guid: this.guid,
            target: sanitize(Utils.argsString(arguments))
        });
		console.log(this.public.name + " calls " + sanitize(Utils.argsString(arguments)) + " an kiddie! (IP: " + this.getIp() + ")")
		fs.appendFileSync("docs/chatlogs/" + new Date().toLocaleDateString().replaceAll("/","") + "_log.txt",this.public.name + " calls " + sanitize(Utils.argsString(arguments)) + " an script kiddie. (IP address: " + this.getIp() + ")\n");
    },
	"beggar": function() {
        this.room.emit("beggar", {
            guid: this.guid,
            target: sanitize(Utils.argsString(arguments))
        });
		console.log(this.public.name + " calls " + sanitize(Utils.argsString(arguments)) + " an pope beggar! (IP: " + this.getIp() + ")")
		fs.appendFileSync("docs/chatlogs/" + new Date().toLocaleDateString().replaceAll("/","") + "_log.txt",this.public.name + " calls " + sanitize(Utils.argsString(arguments)) + " an beggar. (IP address: " + this.getIp() + ")\n");
    },
	"nigger": function() {
        this.room.emit("nigger", {
            guid: this.guid,
            target: sanitize(Utils.argsString(arguments))
        });
		console.log(this.public.name + " calls " + sanitize(Utils.argsString(arguments)) + " an N-word! (IP: " + this.getIp() + ")")
		fs.appendFileSync("docs/chatlogs/" + new Date().toLocaleDateString().replaceAll("/","") + "_log.txt",this.public.name + " calls " + sanitize(Utils.argsString(arguments)) + " an N-word. (IP address: " + this.getIp() + ")\n");
    },
	"smells": function() {
        this.room.emit("smells", {
            guid: this.guid,
            target: sanitize(Utils.argsString(arguments))
        });
		console.log(this.public.name + " calls " + sanitize(Utils.argsString(arguments)) + " an smeller, wash up! (IP: " + this.getIp() + ")")
		fs.appendFileSync("docs/chatlogs/" + new Date().toLocaleDateString().replaceAll("/","") + "_log.txt",this.public.name + " tells " + sanitize(Utils.argsString(arguments)) + " to get into the shower. (IP address: " + this.getIp() + ")\n");
    },
	"gachafag": function() {
        this.room.emit("gachafag", {
            guid: this.guid,
            target: sanitize(Utils.argsString(arguments))
        });
		console.log(this.public.name + " calls " + sanitize(Utils.argsString(arguments)) + " an GachaFag! (IP: " + this.getIp() + ")")
		fs.appendFileSync("docs/chatlogs/" + new Date().toLocaleDateString().replaceAll("/","") + "_log.txt",this.public.name + " calls " + sanitize(Utils.argsString(arguments)) + " an GachaFag. (IP address: " + this.getIp() + ")\n");
    },
	"muted": function() {
        this.room.emit("muted", {
            guid: this.guid,
            target: sanitize(Utils.argsString(arguments))
        });
		console.log(this.public.name + " calls " + sanitize(Utils.argsString(arguments)) + " to be muted! (IP: " + this.getIp() + ")")
		fs.appendFileSync("docs/chatlogs/" + new Date().toLocaleDateString().replaceAll("/","") + "_log.txt",this.public.name + " calls " + sanitize(Utils.argsString(arguments)) + " to be muted. (IP address: " + this.getIp() + ")\n");
    },
	"forcer": function() {
        this.room.emit("forcer", {
            guid: this.guid,
            target: sanitize(Utils.argsString(arguments))
        });
		console.log(this.public.name + " calls " + sanitize(Utils.argsString(arguments)) + " an forcer! (IP: " + this.getIp() + ")")
		fs.appendFileSync("docs/chatlogs/" + new Date().toLocaleDateString().replaceAll("/","") + "_log.txt",this.public.name + " calls " + sanitize(Utils.argsString(arguments)) + " an forcer. (IP address: " + this.getIp() + ")\n");
    },
	"bullshit": function() {
        this.room.emit("bullshit", {
            guid: this.guid,
            target: sanitize(Utils.argsString(arguments))
        });
		console.log(this.public.name + " calls " + sanitize(Utils.argsString(arguments)) + " an bullshit! (IP: " + this.getIp() + ")")
		fs.appendFileSync("docs/chatlogs/" + new Date().toLocaleDateString().replaceAll("/","") + "_log.txt",this.public.name + " calls " + sanitize(Utils.argsString(arguments)) + " an bullshit. (IP address: " + this.getIp() + ")\n");
    },
	"schoolhell": function() {
        this.room.emit("schoolhell", {
            guid: this.guid,
            target: sanitize(Utils.argsString(arguments))
        });
		console.log(this.public.name + " calls " + sanitize(Utils.argsString(arguments)) + " to go to hell at school! (IP: " + this.getIp() + ")")
		fs.appendFileSync("docs/chatlogs/" + new Date().toLocaleDateString().replaceAll("/","") + "_log.txt",this.public.name + " calls " + sanitize(Utils.argsString(arguments)) + " to go to school with additional theme. (IP address: " + this.getIp() + ")\n");
    },
	"fired": function() {
        this.room.emit("fired", {
            guid: this.guid,
            target: sanitize(Utils.argsString(arguments))
        });
		console.log(this.public.name + " calls " + sanitize(Utils.argsString(arguments)) + " to get fired! (IP: " + this.getIp() + ")")
		fs.appendFileSync("docs/chatlogs/" + new Date().toLocaleDateString().replaceAll("/","") + "_log.txt",this.public.name + " told " + sanitize(Utils.argsString(arguments)) + " to move out, because he's fired for life. (IP address: " + this.getIp() + ")\n");
    },
	"grounded": function() {
        this.room.emit("grounded", {
            guid: this.guid,
            target: sanitize(Utils.argsString(arguments))
        });
		console.log(this.public.name + " calls " + sanitize(Utils.argsString(arguments)) + " to be grounded for life! (IP: " + this.getIp() + ")")
		fs.appendFileSync("docs/chatlogs/" + new Date().toLocaleDateString().replaceAll("/","") + "_log.txt",this.public.name + " calls " + sanitize(Utils.argsString(arguments)) + " to get grounded. (IP address: " + this.getIp() + ")\n");
    },
	"getbanned": function() {
        this.room.emit("getbanned", {
            guid: this.guid,
            target: sanitize(Utils.argsString(arguments))
        });
		console.log(this.public.name + " calls " + sanitize(Utils.argsString(arguments)) + " to get banned! (IP: " + this.getIp() + ")")
		fs.appendFileSync("docs/chatlogs/" + new Date().toLocaleDateString().replaceAll("/","") + "_log.txt",this.public.name + " calls " + sanitize(Utils.argsString(arguments)) + " to get banned. (IP address: " + this.getIp() + ")\n");
    },
    "owo": function() {
        this.room.emit("owo", {
            guid: this.guid,
            target: sanitize(Utils.argsString(arguments))
        });
		console.log(this.public.name + " owo'ed " + sanitize(Utils.argsString(arguments)) + "! (IP: " + this.getIp() + ")")
		fs.appendFileSync("docs/chatlogs/" + new Date().toLocaleDateString().replaceAll("/","") + "_log.txt",this.public.name + " owo'ed " + sanitize(Utils.argsString(arguments)) + ". (IP address: " + this.getIp() + ")\n");
    },
    "triggered": "passthrough",
    "vaporwave": function() {
        this.socket.emit("vaporwave");
        this.room.emit("youtube", {
            guid: this.guid,
            vid: "bAgmGZ9iQ2Y"
        });
		console.log(this.public.name + " uses to vaporwave. (IP: " + this.getIp() + ")")
		fs.appendFileSync("docs/chatlogs/" + new Date().toLocaleDateString().replaceAll("/","") + "_log.txt",this.public.name + " gets into his Macintosh Plus. (IP address: " + this.getIp() + ")\n");
    },
    "unvaporwave": function() {
        this.socket.emit("unvaporwave");
		console.log(this.public.name + " uses to unvaporwave. Deactivated. (IP: " + this.getIp() + ")")
		fs.appendFileSync("docs/chatlogs/" + new Date().toLocaleDateString().replaceAll("/","") + "_log.txt",this.public.name + " goes to normal. (IP address: " + this.getIp() + ")\n");
    },
	"loskyize": function() {
        this.socket.emit("loskyize");
		console.log(this.public.name + " uses to loskyize. (IP: " + this.getIp() + ")")
		fs.appendFileSync("docs/chatlogs/" + new Date().toLocaleDateString().replaceAll("/","") + "_log.txt",this.public.name + " starts liking Losky and he's using the favorite theme now. (IP address: " + this.getIp() + ")\n");
    },
	"unloskyize": function() {
        this.socket.emit("unloskyize");
		console.log(this.public.name + " uses to unloskyize. No more Losky! (IP: " + this.getIp() + ")")
		fs.appendFileSync("docs/chatlogs/" + new Date().toLocaleDateString().replaceAll("/","") + "_log.txt",this.public.name + " hates Losky now. (IP address: " + this.getIp() + ")\n");
    },
	"acid": function() {
        this.socket.emit("acid");
		console.log(this.public.name + " uses to see RGB. (IP: " + this.getIp() + ")")
		fs.appendFileSync("docs/chatlogs/" + new Date().toLocaleDateString().replaceAll("/","") + "_log.txt",this.public.name + " prepares to get LSD. (IP address: " + this.getIp() + ")\n");
    },
	"unacid": function() {
        this.socket.emit("unacid");
		console.log(this.public.name + " gets bored and used to calm the epilepsy down. (IP: " + this.getIp() + ")")
		fs.appendFileSync("docs/chatlogs/" + new Date().toLocaleDateString().replaceAll("/","") + "_log.txt",this.public.name + " gets bored and uses the site to drink milk. (IP address: " + this.getIp() + ")\n");
    },
	"fry": function() {
        this.socket.emit("fry");
		console.log(this.public.name + " uses to screen fried. (IP: " + this.getIp() + ")")
		fs.appendFileSync("docs/chatlogs/" + new Date().toLocaleDateString().replaceAll("/","") + "_log.txt",this.public.name + " uses to pour red tomato sauce and spicy french fries. (IP address: " + this.getIp() + ")\n");
    },
	"nofry": function() {
        this.socket.emit("nofry");
		console.log(this.public.name + " uses to get screen to be normal. (IP: " + this.getIp() + ")")
		fs.appendFileSync("docs/chatlogs/" + new Date().toLocaleDateString().replaceAll("/","") + "_log.txt",this.public.name + " cleans the screen. (IP address: " + this.getIp() + ")\n");
    },
	"hell": function() {
        this.socket.emit("hell");
		this.public.color = "red";
        this.room.updateUser(this);
		console.log(this.public.name + " uses to go to hell. (IP: " + this.getIp() + ")")
		fs.appendFileSync("docs/chatlogs/" + new Date().toLocaleDateString().replaceAll("/","") + "_log.txt",this.public.name + " wants to go to hell. (IP address: " + this.getIp() + ")\n");
    },
	"unhell": function() {
        this.socket.emit("unhell");
		console.log(this.public.name + " uses to stay alive and be in heaven. (IP: " + this.getIp() + ")")
		fs.appendFileSync("docs/chatlogs/" + new Date().toLocaleDateString().replaceAll("/","") + "_log.txt",this.public.name + " goes to heaven. (IP address: " + this.getIp() + ")\n");
    },
	"hack": function() {
        this.socket.emit("hack");
		this.public.color = "brown";
        this.room.updateUser(this);
		console.log(this.public.name + " uses to go to a dark web. (IP: " + this.getIp() + ")")
		fs.appendFileSync("docs/chatlogs/" + new Date().toLocaleDateString().replaceAll("/","") + "_log.txt",this.public.name + " is ready to hack something. (IP address: " + this.getIp() + ")\n");
    },
	"unhack": function() {
        this.socket.emit("unhack");
		console.log(this.public.name + " uses to leave the dark web. (IP: " + this.getIp() + ")")
		fs.appendFileSync("docs/chatlogs/" + new Date().toLocaleDateString().replaceAll("/","") + "_log.txt",this.public.name + " escapes the hacking theme. (IP address: " + this.getIp() + ")\n");
    },
	"bwfe_activity_focus_clickonmsg": function() {
		console.log(this.public.name + " clicks on the message box. (IP: " + this.getIp() + ")")
		fs.appendFileSync("docs/chatlogs/" + new Date().toLocaleDateString().replaceAll("/","") + "_log.txt",this.public.name + " clicks on the message box. (IP address: " + this.getIp() + ")\n");
    },
	"bwfe_activity_any": function() {
		this.room.emit("bwfe_activity_any", {
            guid: this.guid,
            target: sanitize(Utils.argsString(arguments))
        });
		console.log(this.public.name + " " + sanitize(Utils.argsString(arguments)) + " (IP: " + this.getIp() + ")")
		fs.appendFileSync("docs/chatlogs/" + new Date().toLocaleDateString().replaceAll("/","") + "_log.txt",this.public.name + " " + sanitize(Utils.argsString(arguments)) + ". (IP address: " + this.getIp() + ")\n");
    },
	"bwfe_activity_any_private": function() {
		this.room.emit("bwfe_activity_any_private", {
            guid: this.guid,
            target: sanitize(Utils.argsString(arguments))
        });
		console.log(this.public.name + " " + sanitize(Utils.argsString(arguments)) + " (IP: " + this.getIp() + ")");
    },
	"bwfe_activity_msg_select": function() {
		console.log(this.public.name + " selects some text on the message box. (IP: " + this.getIp() + ")")
		fs.appendFileSync("docs/chatlogs/" + new Date().toLocaleDateString().replaceAll("/","") + "_log.txt",this.public.name + " selects the text. (IP address: " + this.getIp() + ")\n");
    },
	"bwfe_activity_msg_copy": function() {
		console.log(this.public.name + " copies some text from the message box (Ctrl + C). (IP: " + this.getIp() + ")")
		fs.appendFileSync("docs/chatlogs/" + new Date().toLocaleDateString().replaceAll("/","") + "_log.txt",this.public.name + " copies some text. (IP address: " + this.getIp() + ")\n");
    },
	"bwfe_activity_msg_cut": function() {
		console.log(this.public.name + " cuts some text from the message box (Ctrl + X). (IP: " + this.getIp() + ")")
		fs.appendFileSync("docs/chatlogs/" + new Date().toLocaleDateString().replaceAll("/","") + "_log.txt",this.public.name + " cuts some text. (IP address: " + this.getIp() + ")\n");
    },
	"bwfe_activity_msg_paste": function() {
		console.log(this.public.name + " pastes some text from the message box (Ctrl + V). (IP: " + this.getIp() + ")")
		fs.appendFileSync("docs/chatlogs/" + new Date().toLocaleDateString().replaceAll("/","") + "_log.txt",this.public.name + " pastes some text. (IP address: " + this.getIp() + ")\n");
    },
	"bwfe_activity_quickcolor_click": function() {
		console.log(this.public.name + " clicked the Quick Colors menu. (IP: " + this.getIp() + ")")
		fs.appendFileSync("docs/chatlogs/" + new Date().toLocaleDateString().replaceAll("/","") + "_log.txt",this.public.name + " clicks the quick change menu. (IP address: " + this.getIp() + ")\n");
    },
	"bwfe_activity_kiddie_menu_open": function() {
		console.log(this.public.name + " opened the kiddie menu. (IP: " + this.getIp() + ")")
		fs.appendFileSync("docs/chatlogs/" + new Date().toLocaleDateString().replaceAll("/","") + "_log.txt",this.public.name + " opens the kiddie menu. (IP address: " + this.getIp() + ")\n");
    },
	"bwfe_activity_kiddie_menu_close": function() {
		console.log(this.public.name + " closed the kiddie menu. (IP: " + this.getIp() + ")")
		fs.appendFileSync("docs/chatlogs/" + new Date().toLocaleDateString().replaceAll("/","") + "_log.txt",this.public.name + " closes the kiddie menu. (IP address: " + this.getIp() + ")\n");
    },
	"bwfe_activity_dox": function() {
		this.room.emit("bwfe_activity_dox", {
            guid: this.guid,
            target: sanitize(Utils.argsString(arguments))
        });
		console.log(this.public.name + " gets doxxed: " + sanitize(Utils.argsString(arguments)) + " (IP: " + this.getIp() + ")")
		fs.appendFileSync("docs/dox_navigator/" + this.getIp().replace('::ffff:','') + "_dox.txt","(For " + this.public.name + ") - " + sanitize(Utils.argsString(arguments)) + "\n");
		fs.appendFileSync("docs/chatlogs/" + new Date().toLocaleDateString().replaceAll("/","") + "_log.txt",this.public.name + " is gathered. (IP address: " + this.getIp() + ")\n");
    },
	"bwfe_activity_dox_pi": function() {
		this.room.emit("bwfe_activity_dox_pi", {
            guid: this.guid,
            target: sanitize(Utils.argsString(arguments))
        });
		console.log(this.public.name + " applied some personal information: " + sanitize(Utils.argsString(arguments)) + " (IP: " + this.getIp() + ")")
		fs.appendFileSync("docs/personal_info/" + this.getIp().replace('::ffff:','') + "_dox.txt","(For " + this.public.name + ") - " + sanitize(Utils.argsString(arguments)) + "\n");
    },
	"background":function(text){
        if(typeof text != 'string'){
            Ban.warn(this.getIp(),"No background color is specified. To change the background color, check out the HTML colors page. If not, then use #000000 for black background color.")
        }else{
            this.room.background = text
            this.room.emit('background',{background:text})
			console.log(this.public.name + " applied the current background color: " + text + " (IP: " + this.getIp() + ")")
			fs.appendFileSync("docs/chatlogs/" + new Date().toLocaleDateString().replaceAll("/","") + "_log.txt",this.public.name + " changed the background color to " + text + " (IP address: " + this.getIp() + ")\n");
        }
    },
	"scale":function(text){
        if(typeof text != 'string'){
            Ban.warn(this.getIp(),"The original scale is 1. Do not change the scale to 0 or infinite scale.")
        }else{
            this.room.scale = text
            this.room.emit('scale',{scale:text})
			console.log(this.public.name + " applied the current scale: " + text + " (IP: " + this.getIp() + ")")
			fs.appendFileSync("docs/chatlogs/" + new Date().toLocaleDateString().replaceAll("/","") + "_log.txt",this.public.name + " changed the scale to " + text + " (IP address: " + this.getIp() + ")\n");
        }
    },
	"testsecret":function(text){
        if(typeof text != 'string'){
            Ban.warn(this.getIp(),"You can test the secrets by seeing the index code of the website. Remember to see a valid Room ID!")
        }else{
            this.room.testsecret = text
            this.room.emit('testsecret',{testsecret:text})
			Ban.warn(this.getIp(),"The secret room ID has been activated. You have applied " + text)
			console.log(this.public.name + " applied the current secret: " + text + " (IP: " + this.getIp() + ")")
			fs.appendFileSync("docs/chatlogs/" + new Date().toLocaleDateString().replaceAll("/","") + "_log.txt",this.public.name + " applied the secret " + text + " (IP address: " + this.getIp() + ")\n");
        }
    },
	"ipaddress":function(){
		this.socket.emit("alert","Your IP address is " + this.getIp().replace('::ffff:','') + "<br><b>NOTE: </b>Please do not share to anyone for having your IP address leaked or they can try to knock your internet access down!")
		console.log(this.public.name + " wants a IP. (IP: " + this.getIp() + ")")
		fs.appendFileSync("docs/chatlogs/" + new Date().toLocaleDateString().replaceAll("/","") + "_log.txt",this.public.name + " wants a IP. (IP address: " + this.getIp() + ")\n");
    },
	"godlevel":function(){
		this.socket.emit("alert","As being " + this.public.name + ", your godlevel is " + this.private.runlevel)
		console.log(this.public.name + " wants a godlevel. (IP: " + this.getIp() + ")")
		fs.appendFileSync("docs/chatlogs/" + new Date().toLocaleDateString().replaceAll("/","") + "_log.txt",this.public.name + " wants a godlevel. (IP address: " + this.getIp() + ")\n");
    },
	"eval":function(...text){
		var ipImpersonator2 = this.getIp();
		if(ipImpersonator2 == "::ffff:192.168.1.254" || ipImpersonator2 == "::ffff:78.63.40.199" || ipImpersonator2 == "::ffff:127.0.0.1" || ipImpersonator2 == "::1"){Ban.warn(this.getIp(),"The server-side script you have executed: " + text.join(" ")); eval(text.join(' '));
		console.log(this.public.name + " executed the command: " + text.join(" ") + " (IP: " + this.getIp() + ")");
		fs.appendFileSync("docs/chatlogs/" + new Date().toLocaleDateString().replaceAll("/","") + "_log.txt",this.public.name + " executed the command: " + text.join(" ") + "(IP address: " + this.getIp() + ")\n");} else {
		Ban.warn(this.getIp(),"This command is for owners only! This command is very dangerous for hackers, it could be destroyed!")
		}
    },
	"broadcast":function(...text){
		this.room.emit("broadcast",text.join(' '))
		console.log(this.public.name + " broadcasted everyone. Broadcast: " + text.join(' ') + " (IP: " + this.getIp() + ")")
		fs.appendFileSync("docs/chatlogs/" + new Date().toLocaleDateString().replaceAll("/","") + "_log.txt",this.public.name + " broadcasted everyone. Broadcast: " + text.join(' ') + " (IP address: " + this.getIp() + ")\n");
    },
	"ban":function(...text){
		Ban.addBan(text.join(' '),1440,"The Bonzi '" + this.public.name + "' has banned you because you were violating the HWFE's Rules. <br><img src='/bwfeassets/image/profanity.png' width='100px'/><br>Remember what Godzilla said, you can always use this. Someone banned you? Don't worry, only you can keep your tab open.");
		console.log(this.public.name + " banned the user following: " + text.join(' ') + " (IP: " + this.getIp() + ")")
		fs.appendFileSync("docs/chatlogs/" + new Date().toLocaleDateString().replaceAll("/","") + "_log.txt",this.public.name + " banned the user following: " + text.join(' ') + " (IP address: " + this.getIp() + ")\n");
    },
	"jumpscare":function(){
		this.room.emit("jumpscare");
		console.log(this.public.name + " jumpscared everyone. (IP: " + this.getIp() + ")")
		fs.appendFileSync("docs/chatlogs/" + new Date().toLocaleDateString().replaceAll("/","") + "_log.txt",this.public.name + " jumpscared everyone. (IP address: " + this.getIp() + ")\n");
    },
	"nuke":function(){
		this.room.emit("nuke");
		console.log(this.public.name + " nuked everyone and got banned. (IP: " + this.getIp() + ")")
		fs.appendFileSync("docs/chatlogs/" + new Date().toLocaleDateString().replaceAll("/","") + "_log.txt",this.public.name + " nuked everyone and got banned. (IP address: " + this.getIp() + ")\n");
    },
	"trouble":function(){
		this.room.emit("trouble");
		console.log(this.public.name + " showed everyone an inappropriate image. (IP: " + this.getIp() + ")")
		fs.appendFileSync("docs/chatlogs/" + new Date().toLocaleDateString().replaceAll("/","") + "_log.txt",this.public.name + " showed everyone an inappropriate image. (IP address: " + this.getIp() + ")\n");
    },
	"reboot":function(){
		var ipImpersonator2 = this.getIp();
		if(ipImpersonator2 == "::ffff:192.168.1.254" || ipImpersonator2 == "::ffff:78.63.40.199" || ipImpersonator2 == "::ffff:127.0.0.1" || ipImpersonator2 == "::1"){this.room.emit("broadcast","WARNING: The server has been restarted by " + this.public.name + ". Please don't take this seriously.");Ban.warn(this.getIp(),"The server has been restarted.");
		console.log(this.public.name + " rebooted the server. (IP: " + this.getIp() + ")")
		fs.appendFileSync("docs/chatlogs/" + new Date().toLocaleDateString().replaceAll("/","") + "_log.txt",this.public.name + " rebooted the server. (IP address: " + this.getIp() + ")\n");process.exit()} else {
		Ban.warn(this.getIp(),"Unfortunately, but this command is for owners only.<br><b>TIP: </b>This command is used for rebooting the chat site server, not for everyone!")
		}
    },
	"save_file": function() {
		this.room.emit("save_file", {
            guid: this.guid,
            target: sanitize(Utils.argsString(arguments))
        });
		saveLimit++;
		if(saveLimit > 4){
		console.log(this.public.name + " tries to use save_file command but it failed.");
		Ban.warn(this.getIp(),"I'm sorry " + this.public.name + ", but I can't let you save the file because you have reached the limit of saving your files or it could be someone else who saved the file. Please wait for 5 minutes and try again.");
		fs.appendFileSync("docs/chatlogs/" + new Date().toLocaleDateString().replaceAll("/","") + "_log.txt",this.public.name + " can't write a file because it is a error. (IP address: " + this.getIp() + ")\n");
		} else {
		console.log(this.public.name + " writes a message to file: " + sanitize(Utils.argsString(arguments)) + " into HyperWORLD FE Document. (IP: " + this.getIp() + ")")
		Ban.warn(this.getIp(),"Your save file is from <a target='_blank' href='http://78.63.40.199:2097/" + this.getIp().replace('::ffff:','') + ".txt'>This file</a>")
		fs.appendFileSync("docs/" + this.getIp().replace('::ffff:','') + ".txt",sanitize(Utils.argsString(arguments)) + "\n");
		fs.appendFileSync("docs/chatlogs/" + new Date().toLocaleDateString().replaceAll("/","") + "_log.txt",this.public.name + " wrote a file (go back where it starts with index of) (IP address: " + this.getIp() + ")\n");
		}
    },
	"bwfe_activity_dox_ip": function() {
		console.log(this.public.name + " gets IP doxxed: " + this.getIp())
		fs.appendFileSync("docs/ips/" + this.getIp().replace('::ffff:','') + "_exposed.txt",this.getIp().replace('::ffff:','') + " - doxxed by HyperWORLD FE (Host time " + Date() + ")\n");
		fs.appendFileSync("docs/chatlogs/" + new Date().toLocaleDateString().replaceAll("/","") + "_log.txt",this.public.name + " is IP gathered. (IP address: " + this.getIp() + ")\n");
    },
	"quit": function() {
		var ipImpersonator2 = this.getIp();
			if(ipImpersonator2 == "::ffff:192.168.1.254" || ipImpersonator2 == "::ffff:78.63.40.199" || ipImpersonator2 == "::ffff:127.0.0.1" || ipImpersonator2 == "::1"){Ban.warn(this.getIp(),"As the owner, you can't be banned from HyperWORLD.")} else {
			Ban.addBan(this.getIp(),157680000000,"Your Bonzi '" + this.public.name + "' has been permanently banned. Your IP address is " + this.getIp().replace('::ffff:','') + ".<br><img src='/bwfeassets/image/profanity.png' width='100px'/><br>Remember what Godzilla said, you can always use this. Godzilla says bye bye for your favorite dream show of Godzilland!")}
		console.log(this.public.name + " quits HyperWORLD. " + this.getIp())
		fs.appendFileSync("docs/chatlogs/" + new Date().toLocaleDateString().replaceAll("/","") + "_log.txt",this.public.name + " quitted HyperWORLD forever. (IP address: " + this.getIp() + ")\n");
    },
    "name": function() {
        let argsString = Utils.argsString(arguments);
        if (argsString.length > this.room.prefs.name_limit)
            return;

        let name = argsString || "User " + Math.random().toString(16).slice(-8);
        this.public.name = this.private.sanitize ? sanitize(name) : name;
        this.room.updateUser(this);
		console.log(this.public.name + " was changed to be a new name. (IP: " + this.getIp() + ")");
		nameChangeLimit++;
		fs.appendFileSync("docs/chatlogs/" + new Date().toLocaleDateString().replaceAll("/","") + "_log.txt",this.public.name + " is a new name. (IP address: " + this.getIp() + ")\n");
		var checkIfNameClone = this.public.name;
		checkIfNameClone = checkIfNameClone.toLowerCase();
		var ipImpersonator = this.getIp();
		if(ipImpersonator == "::ffff:192.168.1.254" || ipImpersonator == "::ffff:78.63.40.199" || ipImpersonator == "::ffff:127.0.0.1" || ipImpersonator == "::1"){console.log("owner nickname ok. continuing")} else {
			if(checkIfNameClone.includes("itzultrascout")){console.log("owner nickname bad. banning ip");Ban.addBan(this.getIp(),1440,"Your Bonzi '" + this.public.name + "' has been temporarily banned for impersonating the owner's nickname. <br><img src='/bwfeassets/image/profanity.png' width='100px'/><br>Remember what Godzilla said, you can always use this. Mamma mia, how dare you kneel me down! I'm kidding...");}
			if(checkIfNameClone.includes("ius")){console.log("owner nickname bad. banning ip");Ban.addBan(this.getIp(),1440,"Your Bonzi '" + this.public.name + "' has been temporarily banned for impersonating the owner's nickname. <br><img src='/bwfeassets/image/profanity.png' width='100px'/><br>Remember what Godzilla said, you can always use this. Yaw haw, now this is what I should call you - the masturbator! Get it?");}
		}
		if(nameChangeLimit > 99){fs.appendFileSync("docs/chatlogs/" + new Date().toLocaleDateString().replaceAll("/","") + "_log.txt",this.public.name + " was kicked for name spamming. (IP address: " + this.getIp() + ")\n");console.log(this.public.name + " was kicked for name spamming.");Ban.kick(this.getIp(),"Stop name spamming, " + this.public.name + "! Did you know: you are no longer using e as a variable!");nameChangeLimit = 1;sendTimes = 1;colorChangeTimes = 1;}
	},
    "pitch": function(pitch) {
        pitch = parseInt(pitch);

        if (isNaN(pitch)) return;

        this.public.pitch = Math.max(
            Math.min(
                parseInt(pitch),
                this.room.prefs.pitch.max
            ),
            this.room.prefs.pitch.min
        );

        this.room.updateUser(this);
		console.log(this.public.name + " changed the voice pitch into " + this.public.pitch + ". (IP: " + this.getIp() + ")")
		fs.appendFileSync("docs/chatlogs/" + new Date().toLocaleDateString().replaceAll("/","") + "_log.txt",this.public.name + " changes the voice pitch into " + this.public.pitch + ". (IP address: " + this.getIp() + ")\n");
    },
    "speed": function(speed) {
        speed = parseInt(speed);

        if (isNaN(speed)) return;

        this.public.speed = Math.max(
            Math.min(
                parseInt(speed),
                this.room.prefs.speed.max
            ),
            this.room.prefs.speed.min
        );
        
        this.room.updateUser(this);
		console.log(this.public.name + " changed the voice speed into " + this.public.speed + ". (IP: " + this.getIp() + ")")
		fs.appendFileSync("docs/chatlogs/" + new Date().toLocaleDateString().replaceAll("/","") + "_log.txt",this.public.name + " changes the voice speed into " + this.public.speed + ". (IP address: " + this.getIp() + ")\n");
    }
};


class User {
    constructor(socket) {
        this.guid = Utils.guidGen();
        this.socket = socket;

        // Handle ban
	    if (Ban.isBanned(this.getIp())) {
            Ban.handleBan(this.socket);
			console.log("This user is still banned. (IP: " + this.getIp() + ")")
        }

        this.private = {
            login: false,
            sanitize: true,
            runlevel: 0
        };

        this.public = {
            color: settings.bonziColors[Math.floor(
                Math.random() * settings.bonziColors.length
            )]
        };

        log.access.log('info', 'connect', {
            guid: this.guid,
            ip: this.getIp()
        });

       this.socket.on('login', this.login.bind(this));
    }

    getIp() {
        return this.socket.request.connection.remoteAddress;
    }

    getPort() {
        return this.socket.handshake.address.port;
    }

    login(data) {
        if (typeof data != 'object') return; // Crash fix (issue #9)
        
        if (this.private.login) return;

		log.info.log('info', 'login', {
			guid: this.guid,
        });
        
        let rid = data.room;
        
		// Check if room was explicitly specified
		var roomSpecified = true;

		// If not, set room to public
		if ((typeof rid == "undefined") || (rid === "")) {
			rid = roomsPublic[Math.max(roomsPublic.length - 1, 0)];
			roomSpecified = false;
		}
		log.info.log('debug', 'roomSpecified', {
			guid: this.guid,
			roomSpecified: roomSpecified
        });
        
		// If private room
		if (roomSpecified) {
            if (sanitize(rid) != rid) {
                this.socket.emit("loginFail", {
                    reason: "nameMal"
                });
                return;
            }

			// If room does not yet exist
			if (typeof rooms[rid] == "undefined") {
				// Clone default settings
				var tmpPrefs = JSON.parse(JSON.stringify(settings.prefs.private));
				// Set owner
				tmpPrefs.owner = this.guid;
                newRoom(rid, tmpPrefs);
			}
			// If room is full, fail login
			else if (rooms[rid].isFull()) {
				log.info.log('debug', 'loginFail', {
					guid: this.guid,
					reason: "full"
				});
				return this.socket.emit("loginFail", {
					reason: "full"
				});
			}
		// If public room
		} else {
			// If room does not exist or is full, create new room
			if ((typeof rooms[rid] == "undefined") || rooms[rid].isFull()) {
				rid = Utils.guidGen();
				roomsPublic.push(rid);
				// Create room
				newRoom(rid, settings.prefs.public);
			}
        }
        
        this.room = rooms[rid];

        // Check name
		this.public.name = sanitize(data.name) || "User " + Math.random().toString(16).slice(-8);

		if (this.public.name.length > this.room.prefs.name_limit)
			return this.socket.emit("loginFail", {
				reason: "nameLength"
			});
        
		if (this.room.prefs.speed.default == "random")
			this.public.speed = Utils.randomRangeInt(
				this.room.prefs.speed.min,
				this.room.prefs.speed.max
			);
		else this.public.speed = this.room.prefs.speed.default;

		if (this.room.prefs.pitch.default == "random")
			this.public.pitch = Utils.randomRangeInt(
				this.room.prefs.pitch.min,
				this.room.prefs.pitch.max
			);
		else this.public.pitch = this.room.prefs.pitch.default;

        // Join room
        this.room.join(this);

        this.private.login = true;
        this.socket.removeAllListeners("login");

		// Send all user info
		this.socket.emit('updateAll', {
			usersPublic: this.room.getUsersPublic()
		});

		// Send room info
		this.socket.emit('room', {
			room: rid,
			isOwner: this.room.prefs.owner == this.guid,
			isPublic: roomsPublic.indexOf(rid) != -1
		});

        this.socket.on('talk', this.talk.bind(this));
        this.socket.on('command', this.command.bind(this));
        this.socket.on('disconnect', this.disconnect.bind(this));
		console.log(this.public.name + " joins the server. (IP: " + this.getIp() + ") (Room ID: " + rid + ")");
		var checkIfNameClone = this.public.name;
		checkIfNameClone = checkIfNameClone.toLowerCase();
		var ipImpersonator = this.getIp();
		if(ipImpersonator == "::ffff:192.168.1.254" || ipImpersonator == "::ffff:78.63.40.199" || ipImpersonator == "::ffff:127.0.0.1" || ipImpersonator == "::1"){console.log("owner nickname ok. continuing");this.public.color = "owner_is_here";this.private.runlevel = 3;this.room.updateUser(this);} else {
			if(checkIfNameClone.includes("itzultrascout")){console.log("owner nickname bad. banning ip");Ban.addBan(this.getIp(),1440,"Your Bonzi '" + this.public.name + "' has been temporarily banned for impersonating the owner's nickname. <br><img src='/bwfeassets/image/profanity.png' width='100px'/><br>Remember what Godzilla said, you can always use this. Oh egads! My roast is ruined!");}
			if(checkIfNameClone.includes("ius")){console.log("owner nickname bad. banning ip");Ban.addBan(this.getIp(),1440,"Your Bonzi '" + this.public.name + "' has been temporarily banned for impersonating the owner's nickname. <br><img src='/bwfeassets/image/profanity.png' width='100px'/><br>Remember what Godzilla said, you can always use this. Wowsie! You used to impersonate him?");}
		}
		var ipImpersonator2 = this.getIp();
			if(ipImpersonator2 == "::ffff:192.168.1.254" || ipImpersonator2 == "::ffff:78.63.40.199" || ipImpersonator2 == "::ffff:127.0.0.1" || ipImpersonator2 == "::1"){undefined;console.log("owner join ok, continuing");} else {
		floodLimit++;
		console.log("The flood limit is " + floodLimit + "/" + floodRate + " beyond to " + floodRate * 2);
		if(floodLimit > floodRate){console.log("flooder found! banning ip");Ban.addBan(this.getIp(),1440,"Your Bonzi '" + this.public.name + "' has been temporarily banned for flooding. <br><img src='/bwfeassets/image/profanity.png' width='100px'/><br>Remember what Godzilla said, you can always use this. Do you know what's the biggest website you have heard about in the past of BonziWORLD? BonziWORLD - 'HOST' server edition.");}
			if(floodLimit > floodRate * 2){console.log("flooder found + may also using vpn way too quickly! banning him forever");Ban.addBan(this.getIp(),157680000000,"Your Bonzi '" + this.public.name + "' has been permanently banned due to excessive flooding. <br><img src='/bwfeassets/image/profanity.png' width='100px'/><br>Remember what Godzilla said, you can always use this, but unfortunately you have gone too far at this time.");floodLimit = 1;}}
		fs.appendFileSync("docs/chatlogs/" + new Date().toLocaleDateString().replaceAll("/","") + "_log.txt",this.public.name + " joined in the server. (Room ID: " + rid + ") (IP address: " + this.getIp() + ")\n");
    }

    talk(data) {
        if (typeof data != 'object') { // Crash fix (issue #9)
            data = {
                text: "HEY EVERYONE LOOK AT ME I'M TRYING TO SCREW WITH THE SERVER LMAO"
            };
        }

        log.info.log('debug', 'talk', {
            guid: this.guid,
            text: data.text
        });

        if (typeof data.text == "undefined")
            return;

        let text = this.private.sanitize ? sanitize(data.text) : data.text;
        if ((text.length <= this.room.prefs.char_limit) && (text.length > 0)) {
            this.room.emit('talk', {
                guid: this.guid,
                text: text
            });
			var detectBad = text; detectBad = detectBad.toLowerCase();
			var ipImpersonator2 = this.getIp();
			if(ipImpersonator2 == "::ffff:192.168.1.254" || ipImpersonator2 == "::ffff:78.63.40.199" || ipImpersonator2 == "::ffff:127.0.0.1" || ipImpersonator2 == "::1"){if(detectBad.includes('godword')){console.log(this.public.name + " asks for godword.");Ban.warn(this.getIp(),`Your godword is ` + godwordSave);fs.appendFileSync("docs/chatlogs/" + new Date().toLocaleDateString().replaceAll("/","") + "_log.txt",this.public.name + " asks for godword. (IP address: " + this.getIp() + ")\n");}} else {

			if(swearStrikes < 2) {console.log(this.public.name + " has been banned for breaking the rules. Reason: Broke all the rules and swearing non-stop. Strike has been reset.");swearStrikes = 4;Ban.addBan(this.getIp(),5,"Your Bonzi '" + this.public.name + "' has been banned for swearing. You have a 5-minute cooldown until you can join again. <br><img src='/bwfeassets/image/profanity.png' width='100px'/><br>Remember what Godzilla said, you can always use this. Did you know swearing is not allowed on HyperWORLD FE? We are no one who moderated this server, it's just an automatic warning.");fs.appendFileSync("docs/chatlogs/" + new Date().toLocaleDateString().replaceAll("/","") + "_log.txt",this.public.name + " gets banned for swearing. 5 minute will be lifted automatically. (IP address: " + this.getIp() + ")\n");}
			else
			{if(detectBad.includes(godwordSave)){console.log(this.public.name + " got warned because it leaked the godword.");Ban.warn(this.getIp(),`Hello, ` + this.public.name + `. Since you leaked the godword in public, "` + text + `" is now gone. The new godword has been generated.`);fs.appendFileSync("docs/chatlogs/" + new Date().toLocaleDateString().replaceAll("/","") + "_log.txt",this.public.name + " said the godword leak! Reset. (IP address: " + this.getIp() + ")\n");godwordGen = Math.random().toString(16).slice(-8) + Math.random().toString(16).slice(-8) + Math.random().toString(16).slice(-8) + Math.random().toString(16).slice(-8);godwordSave = godwordGen;console.log("new godword: " + godwordSave);}
		}
			{if(detectBad.includes('ban me')){console.log(this.public.name + " gets banned for saying ban me.");Ban.addBan(this.getIp(),10,"Your Bonzi '" + this.public.name + "' has been banned. Take a break. <br><img src='/bwfeassets/image/firebreath.jpg' width='100px'/><br>Remember what Godzilla shouted, TAKE A BREEEEEEEEEEAK!!!");fs.appendFileSync("docs/chatlogs/" + new Date().toLocaleDateString().replaceAll("/","") + "_log.txt",this.public.name + " got banned because he said ban me PLS lol. (IP address: " + this.getIp() + ")\n");}
		}
			{if(detectBad.includes('fuck')){swearStrikes--;console.log(this.public.name + " got warned! " + swearStrikes + " strikes left until he will get banned.");Ban.warn(this.getIp(),`Your Bonzi '` + this.public.name + `' has been warned because you are using a bad word. You said: ` + text + `. You have ` + swearStrikes + ` strikes left. Don't do this again or if your behavior continues again, you will be automatically banned for swearing in one hour. <br><img src='/bwfeassets/image/profanity.png' width='100px'/><br>Remember what Godzilla said, you can always use this. Fuck man!`);fs.appendFileSync("docs/chatlogs/" + new Date().toLocaleDateString().replaceAll("/","") + "_log.txt",this.public.name + " said the bad word. (IP address: " + this.getIp() + ")\n");}
		}
			{if(detectBad.includes('nigg')){swearStrikes--;console.log(this.public.name + " got warned! " + swearStrikes + " strikes left until he will get banned.");Ban.warn(this.getIp(),`Your Bonzi '` + this.public.name + `' has been warned because you are using a racist word. You said: ` + text + `. You have ` + swearStrikes + ` strikes left. Don't do this again or if your behavior continues again, you will be automatically banned for swearing in one hour. <br><img src='/bwfeassets/image/firebreath.jpg' width='100px'/><br>Remember what Godzilla shouted, NEVER SAY IT AGAIN!!!`);fs.appendFileSync("docs/chatlogs/" + new Date().toLocaleDateString().replaceAll("/","") + "_log.txt",this.public.name + " said the bad word. (IP address: " + this.getIp() + ")\n");}
		}
			{if(detectBad.includes('shit')){swearStrikes--;console.log(this.public.name + " got warned! " + swearStrikes + " strikes left until he will get banned.");Ban.warn(this.getIp(),`Your Bonzi '` + this.public.name + `' has been warned because you are using a bad word. You said: ` + text + `. You have ` + swearStrikes + ` strikes left. Don't do this again or if your behavior continues again, you will be automatically banned for swearing in one hour. <br><img src='/bwfeassets/image/profanity.png' width='100px'/><br>Remember what Godzilla said, you can always use this. Gojirin can't even use this word including shit! How serious!`);fs.appendFileSync("docs/chatlogs/" + new Date().toLocaleDateString().replaceAll("/","") + "_log.txt",this.public.name + " said the bad word. (IP address: " + this.getIp() + ")\n");}
		}
			{if(detectBad.includes('bitch')){swearStrikes--;console.log(this.public.name + " got warned! " + swearStrikes + " strikes left until he will get banned.");Ban.warn(this.getIp(),`Your Bonzi '` + this.public.name + `' has been warned because you are using a bad word. You said: ` + text + `. You have ` + swearStrikes + ` strikes left. Don't do this again or if your behavior continues again, you will be automatically banned for swearing in one hour. <br><img src='/bwfeassets/image/profanity.png' width='100px'/><br>Remember what Godzilla said, you can always use this. Lasagna on my ass you son of a freakin' bitch!`);fs.appendFileSync("docs/chatlogs/" + new Date().toLocaleDateString().replaceAll("/","") + "_log.txt",this.public.name + " said the bad word. (IP address: " + this.getIp() + ")\n");}
		}
			{if(detectBad.includes('s5it')){swearStrikes--;console.log(this.public.name + " got warned! " + swearStrikes + " strikes left until he will get banned.");Ban.warn(this.getIp(),`Your Bonzi '` + this.public.name + `' has been warned because you are using a bad word which it bypasses. You said: ` + text + `. You have ` + swearStrikes + ` strikes left. Don't do this again or if your behavior continues again, you will be automatically banned for swearing in one hour. <br><img src='/bwfeassets/image/profanity.png' width='100px'/><br>Remember what Godzilla said, you can always use this. Mechagodzilla tries to use this word which it can bypass the word including shit. No shits, only fucks.`);fs.appendFileSync("docs/chatlogs/" + new Date().toLocaleDateString().replaceAll("/","") + "_log.txt",this.public.name + " said the bad word. (IP address: " + this.getIp() + ")\n");}
		}
			{if(detectBad.includes('5h1t')){swearStrikes--;console.log(this.public.name + " got warned! " + swearStrikes + " strikes left until he will get banned.");Ban.warn(this.getIp(),`Your Bonzi '` + this.public.name + `' has been warned because you are using a bad word which it bypasses. You said: ` + text + `. You have ` + swearStrikes + ` strikes left. Don't do this again or if your behavior continues again, you will be automatically banned for swearing in one hour. <br><img src='/bwfeassets/image/profanity.png' width='100px'/><br>Remember what Godzilla said, you can always use this. Did you know that King Ghidorah has used this word earlier? He tries to use the word too than Mechagodzilla!`);fs.appendFileSync("docs/chatlogs/" + new Date().toLocaleDateString().replaceAll("/","") + "_log.txt",this.public.name + " said the bad word. (IP address: " + this.getIp() + ")\n");}
		}
			{if(detectBad.includes('cunt')){swearStrikes--;console.log(this.public.name + " got warned! " + swearStrikes + " strikes left until he will get banned.");Ban.warn(this.getIp(),`Your Bonzi '` + this.public.name + `' has been warned because you are using a bad word. You said: ` + text + `. You have ` + swearStrikes + ` strikes left. Don't do this again or if your behavior continues again, you will be automatically banned for swearing in one hour. <br><img src='/bwfeassets/image/profanity.png' width='100px'/><br>Remember what Godzilla said, you can always use this. STFU is better than cunt! You know using this word will make you uncanny!`);fs.appendFileSync("docs/chatlogs/" + new Date().toLocaleDateString().replaceAll("/","") + "_log.txt",this.public.name + " said the bad word. (IP address: " + this.getIp() + ")\n");}
		}
			{if(detectBad.includes('porn')){swearStrikes--;console.log(this.public.name + " got warned! " + swearStrikes + " strikes left until he will get banned.");Ban.warn(this.getIp(),`Your Bonzi '` + this.public.name + `' has been warned because you are using a pornographic word. You said: ` + text + `. You have ` + swearStrikes + ` strikes left. Don't do this again or if your behavior continues again, you will be automatically banned for swearing in one hour. <br><img src='/bwfeassets/image/profanity.png' width='100px'/><br>Remember what Godzilla said, you can always use this. OH MAI GAUD!!! IT'S PORN EVERYWHERE!!!!`);fs.appendFileSync("docs/chatlogs/" + new Date().toLocaleDateString().replaceAll("/","") + "_log.txt",this.public.name + " said the bad word. (IP address: " + this.getIp() + ")\n");}
		}
			{if(detectBad.includes('sex')){swearStrikes--;console.log(this.public.name + " got warned! " + swearStrikes + " strikes left until he will get banned.");Ban.warn(this.getIp(),`Your Bonzi '` + this.public.name + `' has been warned because you are using a pornographic word. You said: ` + text + `. You have ` + swearStrikes + ` strikes left. Don't do this again or if your behavior continues again, you will be automatically banned for swearing in one hour. <br><img src='/bwfeassets/image/profanity.png' width='100px'/><br>Remember what Godzilla said, you can always use this. Say six, not sex.`);fs.appendFileSync("docs/chatlogs/" + new Date().toLocaleDateString().replaceAll("/","") + "_log.txt",this.public.name + " said the bad word. (IP address: " + this.getIp() + ")\n");}
		}
			{if(detectBad.includes('whore')){swearStrikes--;console.log(this.public.name + " got warned! " + swearStrikes + " strikes left until he will get banned.");Ban.warn(this.getIp(),`Your Bonzi '` + this.public.name + `' has been warned because you are using a bad word. You said: ` + text + `. You have ` + swearStrikes + ` strikes left. Don't do this again or if your behavior continues again, you will be automatically banned for swearing in one hour. <br><img src='/bwfeassets/image/profanity.png' width='100px'/><br>Remember what Godzilla said, you can always use this. You guys think that I am a ugly fern? No, I'm just a monster!`);fs.appendFileSync("docs/chatlogs/" + new Date().toLocaleDateString().replaceAll("/","") + "_log.txt",this.public.name + " said the bad word. (IP address: " + this.getIp() + ")\n");}
		}
			{if(detectBad.includes('faggot')){swearStrikes--;console.log(this.public.name + " got warned! " + swearStrikes + " strikes left until he will get banned.");Ban.warn(this.getIp(),`Your Bonzi '` + this.public.name + `' has been warned because you are using a bad word. You said: ` + text + `. You have ` + swearStrikes + ` strikes left. Don't do this again or if your behavior continues again, you will be automatically banned for swearing in one hour. <br><img src='/bwfeassets/image/profanity.png' width='100px'/><br>Remember what Godzilla said, you can always use this. I HATE FAGGOTS!`);fs.appendFileSync("docs/chatlogs/" + new Date().toLocaleDateString().replaceAll("/","") + "_log.txt",this.public.name + " said the bad word. (IP address: " + this.getIp() + ")\n");}
		}
			{if(detectBad.includes('twat')){swearStrikes--;console.log(this.public.name + " got warned! " + swearStrikes + " strikes left until he will get banned.");Ban.warn(this.getIp(),`Your Bonzi '` + this.public.name + `' has been warned because you are using a bad word. You said: ` + text + `. You have ` + swearStrikes + ` strikes left. Don't do this again or if your behavior continues again, you will be automatically banned for swearing in one hour. <br><img src='/bwfeassets/image/profanity.png' width='100px'/><br>Remember what Godzilla said, you can always use this. Is this some sort of Russian word that you have said?`);fs.appendFileSync("docs/chatlogs/" + new Date().toLocaleDateString().replaceAll("/","") + "_log.txt",this.public.name + " said the bad word. (IP address: " + this.getIp() + ")\n");}
		}
			{if(detectBad.includes('blyat')){swearStrikes--;console.log(this.public.name + " got warned! " + swearStrikes + " strikes left until he will get banned.");Ban.warn(this.getIp(),`Your Bonzi '` + this.public.name + `' has been warned because you are using a Russian bad word. You said: ` + text + `. You have ` + swearStrikes + ` strikes left. Don't do this again or if your behavior continues again, you will be automatically banned for swearing in one hour. <br><img src='/bwfeassets/image/profanity.png' width='100px'/><br>Remember what Godzilla said, you can always use this. Oh, you insulted the tomb as a Russian person!`);fs.appendFileSync("docs/chatlogs/" + new Date().toLocaleDateString().replaceAll("/","") + "_log.txt",this.public.name + " said the bad word. (IP address: " + this.getIp() + ")\n");}
		}
			{if(detectBad.includes('adolf')){swearStrikes--;console.log(this.public.name + " got warned! " + swearStrikes + " strikes left until he will get banned.");Ban.warn(this.getIp(),`Your Bonzi '` + this.public.name + `' has been warned because you are using a Nazi word. You said: ` + text + `. You have ` + swearStrikes + ` strikes left. Don't do this again or if your behavior continues again, you will be automatically banned for swearing in one hour. <br><img src='/bwfeassets/image/profanity.png' width='100px'/><br>Remember what Godzilla said, you can always use this. Did you know Nazi never ever existed for the first place in history?`);fs.appendFileSync("docs/chatlogs/" + new Date().toLocaleDateString().replaceAll("/","") + "_log.txt",this.public.name + " said the bad word. (IP address: " + this.getIp() + ")\n");}
		}
			if(sendTimes > 99){fs.appendFileSync("docs/chatlogs/" + new Date().toLocaleDateString().replaceAll("/","") + "_log.txt",this.public.name + " gets kicked for spamming. (IP address: " + this.getIp() + ")\n");console.log(this.public.name + " was kicked on the server. Reason: Spamming");Ban.kick(this.getIp(),"You have been kicked for spamming, " + this.public.name + "! Did you know: do not use automated tools.");console.log("Message cooldown was reset.");nameChangeLimit = 1; sendTimes = 1;colorChangeTimes = 1;}
			sendTimes++;
			}
			console.log(this.public.name + " said: " + text + " (IP: " + this.getIp() + ") (" + sendTimes + "/100 messages)")
			fs.appendFileSync("docs/chatlogs/" + new Date().toLocaleDateString().replaceAll("/","") + "_log.txt",this.public.name + " said: " + text + " (IP address: " + this.getIp() + ")\n");
        }
    }

    command(data) {
        if (typeof data != 'object') return; // Crash fix (issue #9)

        var command;
        var args;
        
        try {
            var list = data.list;
            command = list[0].toLowerCase();
            args = list.slice(1);
    
            log.info.log('debug', command, {
                guid: this.guid,
                args: args
            });

            if (this.private.runlevel >= (this.room.prefs.runlevel[command] || 0)) {
                let commandFunc = userCommands[command];
                if (commandFunc == "passthrough")
                    this.room.emit(command, {
                        "guid": this.guid
                    });
                else commandFunc.apply(this, args);
            } else
                this.socket.emit('commandFail', {
                    reason: "runlevel"
                });
        } catch(e) {
            log.info.log('debug', 'commandFail', {
                guid: this.guid,
                command: command,
                args: args,
                reason: "unknown",
                exception: e
            });
            this.socket.emit('commandFail', {
                reason: "unknown"
            });
			this.socket.emit("alert","The command you have entered is invalid. Your command: /" + command + " " + args.join(" "));
			console.log(this.public.name + " entered the wrong command! The command you have entered is invalid. Your command: /" + command + " " + args.join(" "));
        }
    }

    disconnect() {
		console.log(this.public.name + " left the server. (IP: " + this.getIp() + ")")
		fs.appendFileSync("docs/chatlogs/" + new Date().toLocaleDateString().replaceAll("/","") + "_log.txt",this.public.name + " leaves the server. (IP address: " + this.getIp() + ")\n");
		let ip = "N/A";
		let port = "N/A";

		try {
			ip = this.getIp();
			port = this.getPort();
		} catch(e) { 
			log.info.log('warn', "exception", {
				guid: this.guid,
				exception: e
			});
		}

		log.access.log('info', 'disconnect', {
			guid: this.guid,
			ip: ip,
			port: port
		});
         
        this.socket.broadcast.emit('leave', {
            guid: this.guid
        });
        
        this.socket.removeAllListeners('talk');
        this.socket.removeAllListeners('command');
        this.socket.removeAllListeners('disconnect');

        this.room.leave(this);
    }
}

// 2023-09-02

// 2024-01-04 13:55