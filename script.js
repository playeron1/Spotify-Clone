console.log("Hello Krish");
async function getSongs(){
    let a = await fetch("http://127.0.0.1:5500/Spotify-Clone/songs/")
    let response = await a.text();
    console.log(response);
    let div = document.createElement("div")
    div.innerHTML = response;
    let as = div.getElementsByTagName("a");
    console.log(as);
    let songs = []
    for(let i=0;i<as.length;i++){
        const element = as[i];
        if(element.href.endsWith(".mp3")){
            songs.push(element.href.split("/songs/")[1]);
        }
    }
    return songs;
}
async function main(){
    let songs = await getSongs();
    console.log(songs);
    let songUL = document.querySelector(".songlist").getElementsByTagName('ul')[0];
    for (const song of songs) {
        songUL.innerHTML = songUL.innerHTML+`<li><img class="invert" src="/Spotify-Clone/music-note-03-stroke-rounded.svg" alt="" srcset="">
        <div class="info">
            <div>${song.replaceAll("%20", " ")}</div>
            <div>Harry</div>
        </div>
        <div class="playnow">
            <span>Play now</span>
            <img  class="invert" src="playsong.svg" style="height: 39px;width: 34px;">
        </div>
        </li>`;       
    }
    var audio = new Audio(songs[0]);
    audio.play();
    audio.addEventListener("loaddata",()=>{
        let duration = audio.duration;
        console.log(duration);
    })

}
main();
