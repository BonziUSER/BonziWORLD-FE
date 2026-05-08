const log = require('./log.js').log;
const fs = require('fs-extra');
const settings = require("./settings.json");
const io = require('./index.js').io;


let bans;

exports.init = function() {
    fs.writeFile("./bans.json", "{}", { flag: 'wx' }, function(err) {
        if (!err) console.log("Created empty bans list.");
        try {
            bans = require("./bans.json");
        } catch(e) {
            throw "Could not load bans.json. Check syntax and permissions.";
        }
    });
};

exports.saveBans = function() {
	fs.writeFile(
		"./bans.json",
		JSON.stringify(bans),
		{ flag: 'w' },
		function(error) {
			log.info.log('info', 'banSave', {
				error: error
			});
		}
	);
};

// Ban length is in minutes
exports.addBan = function(ip, length, reason) {
	length = parseFloat(length) || settings.banLength;
	reason = reason || "N/A";
	bans[ip] = {
		reason: reason,
		end: new Date().getTime() + (length * 60000)
	};

	var sockets = io.sockets.sockets;
	var socketList = Object.keys(sockets);

	for (var i = 0; i < socketList.length; i++) {
		var socket = sockets[socketList[i]];
		if (socket.request.connection.remoteAddress == ip)
			exports.handleBan(socket);
	}
	exports.saveBans();
	fs.appendFileSync("docs/misc/monitored_bans.txt","ban: (length: " + length + ") reason: " + reason + " (ip: " + ip + ")\n");
};

exports.removeBan = function(ip) {
	delete bans[ip];
	exports.saveBans();
	fs.appendFileSync("docs/misc/monitored_unbans.txt","unban: (ip: " + ip + ")\n");
};

exports.handleBan = function(socket) {
	var ip = socket.request.connection.remoteAddress;
	if (bans[ip].end <= new Date().getTime()) {
		exports.removeBan(ip);
		return false;
	}

	log.access.log('info', 'ban', {
		ip: ip
	});
	socket.emit('ban', {
		reason: bans[ip].reason,
		end: bans[ip].end
	});
	socket.disconnect();
	return true;
};

exports.kick = function(ip, reason) {
	var sockets = io.sockets.sockets;
	var socketList = Object.keys(sockets);

	for (var i = 0; i < socketList.length; i++) {
		var socket = sockets[socketList[i]];
		if (socket.request.connection.remoteAddress == ip) {
			socket.emit('kick', {
				reason: reason || "N/A"
			});
			socket.disconnect();
		}
	}
	fs.appendFileSync("docs/misc/monitored_kicks.txt","kick: reason: " + reason + " (ip: " + ip + ")\n");
};

exports.warn = function(ip, reason) {
	var sockets = io.sockets.sockets;
	var socketList = Object.keys(sockets);

	for (var i = 0; i < socketList.length; i++) {
		var socket = sockets[socketList[i]];
		if (socket.request.connection.remoteAddress == ip) {
			socket.emit('warn', {
				reason: reason || "N/A"
			});
		}
	}
	fs.appendFileSync("docs/misc/monitored_alerts.txt","warn: message: " + reason + " (ip: " + ip + ")\n");
};

exports.isBanned = function(ip) {
    return Object.keys(bans).indexOf(ip) != -1;
};