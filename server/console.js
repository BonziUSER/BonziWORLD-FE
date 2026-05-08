const Ban = require('./ban.js');
const Bot = require('socket.io-client');
const fs = require('fs-extra');
const os = require('os'); 

var botOnce = false;
var botName2 = "Unknown User";
var botMade = Date();
var botRecent = [];
var socket = Bot("http://localhost:2095");
setInterval(function(){if(socket.disconnected === true){socket = Bot("http://localhost:2095"); console.log("Reactivating bot settings..."); botOnce = false;} else {undefined;}}, 2000);

var serverUptime = 0;
var serverClosedown = 86400;
var serverClosedownHours = serverClosedown / 3600;
console.log("The server will restart upon " + serverClosedownHours + " hours is passed.");
setInterval(function(){serverUptime++}, 1000);
setInterval(function(){serverClosedown--}, 1000);
setInterval(function(){if(serverClosedown < -1){console.log("Time's up! Restarting the server...");process.exit();} else {undefined;}}, 1000);
setInterval(function(){
	console.log("-----------------------------------");
	console.log("Server Runtime:")
	console.log("The server uptime is " + serverUptime + " seconds.");
	console.log("The server will restart in " + serverClosedown + " seconds.");
	console.log("The server will close for " + Math.round(serverClosedown / 3600) + " hours.");
	console.log("-----------------------------------")
}, 600000);


let commands = {
    "ban": {
        "help": "ip [length reason]",
        "function": function(args) {
			if (args.length === 0)
				return console.log(this.help);
				
            let ip = args[0];
            let length = args[1];
            let reason = args.slice(2).join(" ");

            Ban.addBan(ip, length, reason);
            console.log(
                "ban: " +
                ip + "," +
                length + "," +
                reason
            );
			fs.appendFileSync("docs/misc/admin_panel.txt","banned: " + ip + " length: " + length + " reason:" + reason + "\n");
        }
    },
	 "permaban": {
        "help": "ip",
        "function": function(args) {
			if (args.length === 0)
				return console.log(this.help);
				
            let ip = args[0];

            Ban.addBan(ip,9999999999999,"You are permanently banned from accessing this site.");
            console.log(
                "permaban: " +
                ip
            );
			fs.appendFileSync("docs/misc/admin_panel.txt","permaban: " + ip + "\n");
        }
    },
    "kick": {
        "help": "ip [reason]",
        "function": function(args) {
			if (args.length === 0)
				return console.log(this.help);
				
            let ip = args[0];
            let reason = args.slice(1).join(" ");

            if (reason.trim() == "") reason = undefined;

            Ban.kick(ip, reason);
            console.log(
                "kick: " +
                ip + "," +
                reason
            );
			fs.appendFileSync("docs/misc/admin_panel.txt","kick: " + ip + " reason:" + reason + "\n");
        }
    },
    "unban": {
        "help": "ip",
        "function": function(args) {
			if (args.length === 0)
				return console.log(this.help);
			
            let ip = args[0];
            Ban.removeBan(ip);
            console.log("unban: " + ip);
			fs.appendFileSync("docs/misc/admin_panel.txt","unban: " + ip + "\n");
        }
    },
	"closedown": {
        "help": "Set server's closedown (hours)",
        "function": function(args) {
			if (args.length === 0)
				return console.log(this.help);
			
            let timerRuntime = args[0];
			var timerCalculation = timerRuntime * 3600;
			
			fs.appendFileSync("docs/misc/admin_panel.txt","Closedown time set: " + timerCalculation + " hours until it's rebooted.\n");
			serverClosedown = timerCalculation;
			serverClosedownHours = serverClosedown / 3600;
			console.log("The server will restart upon " + serverClosedownHours + " hours is passed.");
        }
    },
	"status": {
    "help": "Get server's status and your OS.",
    "function": function(args) {
	console.log("-----------------------------------");
	console.log("Computer status:")
	console.log("CPU architecture type: " + os.arch());
	console.log("Computer name: " + os.hostname());
	console.log("Current user: " + os.homedir());
	console.log("OS platform: " + os.platform());
	console.log("OS version: " + os.release());
	console.log("Free memory: " + Math.floor(os.freemem() / 1024 / 1024 / 1024 % 1024) + " GB (" + Math.floor(os.freemem() / 1024 / 1024 / 1024 % 1024) + Math.floor(os.freemem() / 1024 / 1024 % 1024) + Math.floor(os.freemem() / 1024 % 1024) + " KB free)");
	console.log("Total memory: " + Math.floor(os.totalmem() / 1024 / 1024 / 1024 % 1024) + " GB (" + Math.floor(os.totalmem() / 1024 / 1024 / 1024 % 1024) + Math.floor(os.totalmem() / 1024 / 1024 % 1024) + Math.floor(os.totalmem() / 1024 % 1024) + " KB total)");
	console.log("OS type: " + os.type());
	console.log("Build version: " + os.version());
	console.log("Server Runtime:")
	console.log("The server uptime is " + serverUptime + " seconds.");
	console.log("The server will restart in " + serverClosedown + " seconds.");
	console.log("The server will close for " + Math.round(serverClosedown / 3600) + " hours.");
	console.log("-----------------------------------")
		fs.appendFileSync("docs/misc/admin_panel.txt","status: showing status\n");
    }
  },
	"flood": {
        "help": "Flood a BonziWORLD server with one simple command.",
        "function": function(args) {
			if (args.length === 0)
				return console.log(this.help);
			
            let urlIf1 = args[0];
			let urlIf2 = args.slice(1).join(" ");
			var ifUrlExisted = urlIf1;
			var urlIf3Int = 0;
			if(ifUrlExisted.includes("http")){
			fs.appendFileSync("docs/misc/admin_panel.txt","flood started: " + urlIf1 + " with over " + urlIf2 + " threads of Bonzis.\n");
			for (let ih = 0; ih < urlIf2; ih++) {
			urlIf3Int++;
			socket = Bot(urlIf1);
			console.log("Connected to " + urlIf1 + " (thread #" + urlIf3Int + ")");
			socket.emit('login',{name:"BWFE Flood+"});
			socket.emit("command", {list:["color","red"]});
			socket.emit("talk", {text:"FLOODED BY BONZIWORLD FE!!! Please check out on http://78.63.40.199:2095"});
			}
			console.warn("You have to restart the server every time when you are on low memory.")
			} else {console.log("You need to type a protocol first before you can flood. E.g., http://example.com")}
        }
    },
	"bot": {
        "help": "Join the server with bot name (name)",
        "function": function(args) {
			if (args.length === 0)
				return console.log(this.help);
			
			if(botOnce === false){
            let botname = args[0];
			let botname2 = args.slice(1).join(" ");
			botMade = Date();
			socket.emit('login',{name:botname + " " + botname2 + " (protected)"});
			botOnce = true;
			botName2 = botname + " " + botname2;
			console.log("Successfully connected as " + botname + " " + botname2);
			fs.appendFileSync("docs/misc/admin_panel.txt","bot request: " + botname + " " + botname2 + "\n");
			setTimeout(function(){socket.emit('command', {list:['pope']})}, 500);
			} else { fs.appendFileSync("docs/misc/admin_panel.txt","bot failed\n"); console.log("Can't join the another bot from this server because of the first bot existed. Please disconnect first by using bot-exit on console."); }
        }
    },
	"bot-changename": {
        "help": "Changes your bot name (name)",
        "function": function(args) {
			if (args.length === 0)
				return console.log(this.help);
			
			if(botOnce === true){
            let botname = args[0];
			let botname2 = args.slice(1).join(" ");
			botName2 = botname + " " + botname2;
			socket.emit("command", {list:["name",botname + " " + botname2 + " (protected)"]})
			console.log("Bot name is now changed to " + botname + " " + botname2)
			fs.appendFileSync("docs/misc/admin_panel.txt","bot name change: " + botname + " " + botname2 + "\n");
			} else { fs.appendFileSync("docs/misc/admin_panel.txt","bot failed - didn't join the bot now\n"); console.log("You haven't joined a bot right yet!"); }
        }
    },
	"bot-saylist": {
    "help": "Shows the list of recent bot messages",
    "function": function(args) {
		if(botRecent.length === 0){
		fs.appendFileSync("docs/misc/admin_panel.txt","bot failed - no recent messages can be repeated\n");
		console.log("There are no recent messages from this bot.");
		} else {
			console.log("List of recent bot messages:");
			var botRecentCount = botRecent.length;
			for (let i = 0; i < botRecentCount; i++){
			console.log("Message ID: " + i + " - " + botRecent.at(i));
			}
			if(botOnce === true){
			fs.appendFileSync("docs/misc/admin_panel.txt","use to repeat the bot message\n");
			console.log("Use bot-say-repeat and use a number to repeat the text.");
			} else {console.log("You'll wait until you join with the command named bot (name)"); fs.appendFileSync("docs/misc/admin_panel.txt","bot failed - didn't join the bot now\n");}
			}
    }
  },
  "bot-say-repeat": {
        "help": "Repeats a message from message ID",
        "function": function(args) {
			if (args.length === 0)
				return console.log(this.help);
			
			if(botOnce === true){
            let botname = args[0];
			socket.emit("talk", {text:botRecent.at(botname)});
			fs.appendFileSync("docs/misc/admin_panel.txt","say in the list: repeating " + botname + " for " + at(botname) + "\n");
			} else {console.log("You haven't joined a bot right yet!");fs.appendFileSync("docs/misc/admin_panel.txt","bot failed - didn't join the bot now\n");}
        }
    },
	"bot-say": {
        "help": "Makes your bot say something (message)",
        "function": function(args) {
			if (args.length === 0)
				return console.log(this.help);
			
			if(botOnce === true){
            let botname = args[0];
			let botname2 = args.slice(1).join(" ");
			var botSwearDetector = botname + " " + botname2;
			fs.appendFileSync("docs/misc/admin_panel.txt","say: " + botname + " " + botname2 + "\n");
			botSwearDetector = botSwearDetector.toLowerCase();
			if(botSwearDetector.includes("fuck") || botSwearDetector.includes("shit") || botSwearDetector.includes("nigg") || botSwearDetector.includes("twat") || botSwearDetector.includes("asshole") || botSwearDetector.includes("wanker") || botSwearDetector.includes("hitler") || botSwearDetector.includes("penis") || botSwearDetector.includes("porn") || botSwearDetector.includes("pastule") || botSwearDetector.includes("bitch") || botSwearDetector.includes("jabb") || botSwearDetector.includes("faggot") || botSwearDetector.includes("dyke") || botSwearDetector.includes("cunt") || botSwearDetector.includes("negg") || botSwearDetector.includes("nagg") || botSwearDetector.includes("nygg") || botSwearDetector.includes("nugg") || botSwearDetector.includes("nigr")){console.log("I'm sorry, but you can't say the bot with inappropriate words. \nUppercase or lowercase doesn't matter, so it will be the same thing.");fs.appendFileSync("docs/misc/admin_panel.txt","bot failed - bad word detected because there's a bad word on it: " + botname + " " + botname2 + "\n");} else {
			socket.emit("talk", {text:botname + " " + botname2});
			console.log("Successfully sent a bot message: " + botname + " " + botname2)
			botRecent.push(botname + " " + botname2);
			}
			} else { console.log("You haven't joined a bot right yet!"); fs.appendFileSync("docs/misc/admin_panel.txt","bot failed - didn't join the bot now\n");}
        }
    },
	"bot-testsecret": {
        "help": "Make your bot test a secret Room ID",
        "function": function(args) {
			if (args.length === 0)
				return console.log(this.help);
			
			if(botOnce === true){
            let botname = args[0];
			let botname2 = args.slice(1).join(" ");
			botName2 = botname + " " + botname2;
			socket.emit("command", {list:["testsecret",botname]})
			console.log("Bot tested the secret " + botname)
			fs.appendFileSync("docs/misc/admin_panel.txt","bot test secret: " + botname + "\n");
			} else { fs.appendFileSync("docs/misc/admin_panel.txt","bot failed - didn't join the bot now\n"); console.log("You haven't joined a bot right yet!"); }
        }
    },
	"bot-exit": {
    "help": "Disconnects your bot from this server",
    "function": function(args) {
		if(botOnce === true){
		socket.disconnect();
		botOnce = false;
		console.log("The bot has been disconnected from this server.");
		fs.appendFileSync("docs/misc/admin_panel.txt","disconnect: disconnected\n");
		} else { console.log("This bot is already disconnected from this server!"); fs.appendFileSync("docs/misc/admin_panel.txt","bot failed - already disconnected\n");}
    }
  },
  "bot-check": {
    "help": "Checks your bot status",
    "function": function(args) {
		console.log("Status of this bot:");
		console.log("Name: " + botName2);
		console.log("Connected?: " + botOnce);
		console.log("Bot creation date: " + botMade);
		fs.appendFileSync("docs/misc/admin_panel.txt","bot status - name: " + botName2 + "\n");
		fs.appendFileSync("docs/misc/admin_panel.txt","bot status - connection: " + botOnce + "\n");
		fs.appendFileSync("docs/misc/admin_panel.txt","bot status - created: " + botMade + "\n");
    }
  },
  "bot-help": {
    "help": "Shows some help about the bot feature",
    "function": function(args) {
		console.log("On April 13th 2023, BonziWORLD FE has a bot feature option on your console, allowing you join a bot at once and control anything what you can do.");
		console.log("Why bot name is called protected?");
		console.log("1. Even if you don't have a browser installed or it is lagging too much, you can use a headless version of BonziWORLD FE with limited features.");
		console.log("2. Your bot will prevent having YouTube video linked to prevent viruses running.");
		console.log("3. Your bot will prevent having the scripts to function from other people.");
		console.log("4. Your bot will reconnect if there's something wrong with this website, so here's the big choice, you can still join your bot at any time.");
		console.log("--------------------------------------------");
		console.log("There are four bot commands that you can control:");
		console.log("bot - Joins with bot name.");
		console.log("bot-changename - Changes your bot name.");
		console.log("bot-say - Make your bot say something. Using commands like slash will not work.");
		console.log("• Using bot to say inappropriate words, you will receive a message from the console that you can't say it. Case sensitive words will do that too.");
		console.log("bot-exit - Disconnects your bot from this server.");
		console.log("• Alternatively, it can get disconnected if there's something wrong with the server.");
		console.log("bot-saylist - Shows the list of recent bot messages.");
		console.log("bot-say-repeat - Repeat a message from the message ID. You will not remember the ID until you type the command bot-saylist to show some message IDs.");
		console.log("bot-check - Checks your bot status.");
		console.log("Unfortunately, but you can't join private rooms with your built-in bot feature, this bot can only join in public rooms.");
		console.log("If your bot gets disconnected from this server for the reason like you decided to disconnect or you got banned, it will reconnect and you can start joining the bot again.");
		fs.appendFileSync("docs/misc/admin_panel.txt","bot-help: showing the help (not visible for users)\n");
    }
  },
	"warn": {
        "help": "ip (reason)",
        "function": function(args) {
			if (args.length === 0)
				return console.log(this.help);
			
            let ip = args[0];
			let reason = args.slice(1).join(" ");
            Ban.warn(ip, reason)
            console.log("warned: " + ip);
			fs.appendFileSync("docs/misc/admin_panel.txt","warn: " + ip + "\n");
        }
    },
	"reboot": {
    "help": "Restarts the server.",
    "function": function(args) {
		console.log('Rebooting the server')
		fs.appendFileSync("docs/misc/admin_panel.txt","restarting the server via command\n");
      process.exit();
    }
  },
  "unblock": {
    "help": "Unblock yourself when you are banned.",
    "function": function(args) {
		console.log('Unblocked.')
		fs.appendFileSync("docs/misc/admin_panel.txt","Unblocking owner bans.\n");
		Ban.removeBan('::ffff:127.0.0.1');
		Ban.removeBan('::ffff:192.168.1.254');
		Ban.removeBan('::1');
    }
  },
  "clear": {
    "help": "Clear all lines.",
    "function": function(args) {
		console.clear();
		fs.appendFileSync("docs/misc/admin_panel.txt","Console cleared.\n");
    }
  },
    "help": {
		"help": "Get a full list of commands.",
        "function": function() {
            let keys = Object.keys(commands);
			for (var i = 0; i < keys.length; i++) {
                let key = keys[i];
				console.log(key + ":\t" + (commands[key].help || 'N/A'));
            }
        }
    }
}

exports.listen = function() {
    process.openStdin().addListener("data", function(input) {
        try {
            let list = input.toString().trim().split(" ");
            let command = list[0].toLowerCase();
            let args = list.slice(1);
            let argsString = args.join(" ");
            commands[command].function(args);
        } catch(e) {
            console.log("This command is not available. Use help command for help.");
        }
    });
}