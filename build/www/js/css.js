window.onload = function(){
	$.contextMenu({
        selector:"#content",
        items:{
            wallpapers:{
                name:"Themes",
                items:{
                    defaultn:{name:"Default",callback:function(){socket.emit("command",{list:["unhack"]});socket.emit("command",{list:["unacid"]});socket.emit("command",{list:["unloskyize"]});socket.emit("command",{list:["unhell"]});socket.emit("command",{list:["nofry"]});socket.emit("command",{list:["unvaporwave"]})}},
					loskee:{name:"Losky",callback:function(){socket.emit("command",{list:["unhack"]});socket.emit("command",{list:["unacid"]});socket.emit("command",{list:["loskyize"]});socket.emit("command",{list:["unhell"]});socket.emit("command",{list:["nofry"]});socket.emit("command",{list:["unvaporwave"]})}},
					helling:{name:"Devil",callback:function(){socket.emit("command",{list:["unhack"]});socket.emit("command",{list:["unacid"]});socket.emit("command",{list:["unloskyize"]});socket.emit("command",{list:["hell"]});socket.emit("command",{list:["nofry"]});socket.emit("command",{list:["unvaporwave"]})}},
					acidoil:{name:"Acid Mode",callback:function(){socket.emit("command",{list:["unhack"]});socket.emit("command",{list:["acid"]});socket.emit("command",{list:["unloskyize"]});socket.emit("command",{list:["unhell"]});socket.emit("command",{list:["nofry"]});socket.emit("command",{list:["unvaporwave"]})}},
					vaporwavey:{name:"Vaporwave",callback:function(){socket.emit("command",{list:["unhack"]});socket.emit("command",{list:["unacid"]});socket.emit("command",{list:["unloskyize"]});socket.emit("command",{list:["unhell"]});socket.emit("command",{list:["nofry"]});socket.emit("command",{list:["vaporwave"]})}},
					fuckack:{name:"Hacker",callback:function(){socket.emit("command",{list:["unacid"]});socket.emit("command",{list:["hack"]});socket.emit("command",{list:["unloskyize"]});socket.emit("command",{list:["unhell"]});socket.emit("command",{list:["nofry"]});socket.emit("command",{list:["unvaporwave"]})}},
					french:{name:"Deepfried",callback:function(){socket.emit("command",{list:["unacid"]});socket.emit("command",{list:["hack"]});socket.emit("command",{list:["unloskyize"]});socket.emit("command",{list:["unhell"]});socket.emit("command",{list:["fry"]});socket.emit("command",{list:["unvaporwave"]})}}
                }
            },
			emotes:{
                name:"Quick Emotes",
                items:{
                    emote1:{name:"Unbelievable",callback:function(){socket.emit("command",{list:["unbelievable"]})}},
					emote2:{name:"Be surprised",callback:function(){socket.emit("command",{list:["surprised"]})}},
					emote3:{name:"Giggle",callback:function(){socket.emit("command",{list:["laugh"]})}},
					emote4:{name:"Suggest",callback:function(){socket.emit("command",{list:["suggest"]})}},
					emote5:{name:"Blow a kiss",callback:function(){socket.emit("command",{list:["blowkiss"]})}},
					emote6:{name:"Wave",callback:function(){socket.emit("command",{list:["wave"]})}},
					emote7:{name:"Be uncertain",callback:function(){socket.emit("command",{list:["uncertain"]})}},
					emote8:{name:"Get confused",callback:function(){socket.emit("command",{list:["confused"]})}},
					emote9:{name:"Hop",callback:function(){socket.emit("command",{list:["hop"]})}},
					emote10:{name:"Nod",callback:function(){socket.emit("command",{list:["nod"]})}},
					emote11:{name:"Greet",callback:function(){socket.emit("command",{list:["greet"]})}},
					emote12:{name:"Be sad",callback:function(){socket.emit("command",{list:["sad"]})}},
					emote13:{name:"Deafen ears",callback:function(){socket.emit("command",{list:["deafen"]})}},
					emote14:{name:"Open the mouth",callback:function(){socket.emit("command",{list:["openmouth"]})}},
					emote16:{name:"Read a book",callback:function(){socket.emit("command",{list:["read"]})}},
					emote17:{name:"Decline",callback:function(){socket.emit("command",{list:["disagree"]})}},
					emote18:{name:"Hands behind",callback:function(){socket.emit("command",{list:["handback"]})}},
					emote19:{name:"Shh! Be quiet!",callback:function(){socket.emit("command",{list:["shoosh"]})}}
                }
            },
			emotes2:{
                name:"Quick Emotes 2",
                items:{
					emote20:{name:"Think",callback:function(){socket.emit("command",{list:["think"]})}},
					emote21:{name:"Listen",callback:function(){socket.emit("command",{list:["listen"]})}},
					emote22:{name:"Put Headphones",callback:function(){socket.emit("command",{list:["headphones"]})}},
					emote23:{name:"Spin the globe",callback:function(){socket.emit("command",{list:["earth"]})}},
					emote24:{name:"Put sunglasses",callback:function(){socket.emit("command",{list:["swag"]})}},
					emote25:{name:"Instant sunglasses!",callback:function(){socket.emit("command",{list:["swag_still"]})}},
					emote26:{name:"Adjust the sunglasses",callback:function(){socket.emit("command",{list:["swag_adjust"]})}},
					emote27:{name:"Explain",callback:function(){socket.emit("command",{list:["shrug"]})}},
					emote28:{name:"Jump on surfboard",callback:function(){socket.emit("command",{list:["surf"]})}},
					emote29:{name:"Leave",callback:function(){socket.emit("command",{list:["surf_leave"]})}},
					emote30:{name:"Join",callback:function(){socket.emit("command",{list:["surf_join"]})}},
					emote31:{name:"Poof",callback:function(){socket.emit("command",{list:["poof"]})}},
					emote32:{name:"Smile",callback:function(){socket.emit("command",{list:["grin"]})}},
					emote33:{name:"Clap",callback:function(){socket.emit("command",{list:["clap"]})}},
					emote34:{name:"Beat",callback:function(){socket.emit("command",{list:["beat"]})}},
					emote35:{name:"Present",callback:function(){socket.emit("command",{list:["present"]})}},
					emote36:{name:"Praise",callback:function(){socket.emit("command",{list:["praise"]})}},
					emote37:{name:"Backflip",callback:function(){socket.emit("command",{list:["backflip"]})}}
                }
            },
			closedialog:{
                name:"Close",
                callback:function(){undefined}
            }
        }
})}