const fs=require('fs')
let html=fs.readFileSync('index.html','utf8').replace(/<script src="([^"]+)"><\/script>/g,(_,file)=>'<script>\n'+fs.readFileSync(file,'utf8')+'\n</script>')
html=html.replace('<link rel="stylesheet" href="lab.css">',()=>'<style>'+fs.readFileSync('lab.css','utf8')+'</style>')
html=html.replace('src="habitat.mp3"','src="data:audio/mpeg;base64,'+fs.readFileSync('habitat.mp3').toString('base64')+'"')
for(const file of ['meadow.mp3','moon.mp3'])html=html.replace("'"+file+"'",()=>"'data:audio/mpeg;base64,"+fs.readFileSync(file).toString('base64')+"'")
fs.writeFileSync('生境起源.html',html.replace('</head>','<!--\n'+fs.readFileSync('three.LICENSE','utf8')+'\n-->\n</head>'))

fs.copyFileSync('生境起源.html','Edenborn.html')
