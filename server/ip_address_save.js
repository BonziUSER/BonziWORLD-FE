var fs = require("fs")

// Save ip addresses to this array

var ipaddresslist = [];

for (let i = 0; i < 512; i++)
{
var ipaddress = Math.floor(Math.random()*254) + "." + Math.floor(Math.random()*254) + "." + Math.floor(Math.random()*254) + "." + Math.floor(Math.random()*254);
var ipname = ipaddress;
ipaddresslist.push(ipname);
}

fs.writeFileSync("ipaddress_list.txt",ipaddresslist.join("\n"))