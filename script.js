// Replace with the NEW deployment URL of Code.gs.
const API_URL = "https://script.google.com/macros/s/AKfycbxIOwVBqpQiKN_m1IPEocnE_EtvAa4qeqZYT2LYLLuchuG0kPkH-bjQuXzgAvMTM0Ej/exec";
const $=id=>document.getElementById(id);
let token="";
async function api(action,extra={}){
 const r=await fetch(API_URL,{method:"POST",headers:{"Content-Type":"text/plain;charset=utf-8"},body:JSON.stringify({action,token,...extra})});
 const d=await r.json(); if(!d.ok) throw Error(d.error||"Error"); return d;
}
function msg(s){$("msg").textContent=s}
async function run(fn){try{await fn()}catch(e){msg(e.message)}}
function logout(){token="";$("pass").value="";$("cards").replaceChildren();$("controls").hidden=true;$("login").hidden=false;msg("")}
function render(rows){
 const root=$("cards");root.replaceChildren();
 rows.forEach(r=>{
 const card=document.createElement("article");
 const h=document.createElement("h3");h.textContent=r.Name||"परिवार";card.append(h);
 for(const k of ["Name","Father","Gotr","Sambandh","Age","Vivah","Edgu","Work","Mobile","Sex","Village","Distric","Chokala","DOB","Email","B/G","State","OurInfo"]){
 if(!r[k])continue;const p=document.createElement("p");p.textContent=k+": "+r[k];card.append(p);
 }
 if(r.Photo){try{const u=new URL(r.Photo);if(u.protocol==="https:"){const im=document.createElement("img");im.src=u.href;im.alt="Photo";card.append(im)}}catch{}}
 root.append(card);
 });
}
async function load(){
 const d=await api("list");render(d.rows);
 for(const k of ["web","mo","ph"])$(k).value=String(d.settings[k]).toLowerCase()==="yes"?"Yes":"No";
 $("login").hidden=true;$("controls").hidden=false;
}
$("signin").onclick=()=>run(async()=>{const d=await api("login",{pid:$("pid").value.trim(),pass:$("pass").value});token=d.token;$("pass").value="";await load();msg("लॉगिन सफल")});
$("save").onclick=()=>run(async()=>{await api("privacy",{settings:{"Pub-Web":$("web").value,"Pub-Mo":$("mo").value,"Pub-Ph":$("ph").value}});msg("सेटिंग सेव हो गई")});
$("del").onclick=()=>run(async()=>{if(!confirm("क्या आप अपना पूरा खाता और दोनों शीट का डेटा स्थायी रूप से हटाना चाहते हैं?"))return;if(!confirm("यह वापस नहीं होगा। अंतिम पुष्टि करें?"))return;await api("delete");logout();msg("खाता डिलीट हो गया")});
$("logout").onclick=logout;
