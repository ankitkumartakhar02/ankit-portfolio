
(function(){
"use strict";
var reduced=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
var progress=document.getElementById("progress");
function onScroll(){var h=document.documentElement,max=h.scrollHeight-h.clientHeight;progress.style.width=(max>0?(h.scrollTop/max)*100:0)+"%";}
window.addEventListener("scroll",onScroll,{passive:true});onScroll();
var roles=["Frontend Developer","ReactJS Builder","Android App Maker","API Integrator"],typed=document.getElementById("typed");
if(!reduced){var ri=0;setInterval(function(){ri=(ri+1)%roles.length;typed.style.transition="opacity .28s ease";typed.style.opacity="0";
setTimeout(function(){typed.textContent=roles[ri];typed.style.opacity="1";},290);},4400);}
var lines=[["> ","Good day. All systems are online.",""],["> ","Subject: ","hl:Ankit Kumar — Frontend Developer"],
["> ","Base: GEC Bharatpur, India · B.Tech CSE",""],["> ","Modules: ","hl:ReactJS · REST APIs · Android"],
["> ","Status: ","ok:Open to opportunities"],["> ","Scroll to inspect the full file, or ask me below.",""]];
var con=document.getElementById("console");
function fullOf(L){return L[1]+(L[2]?L[2].split(":").slice(1).join(":"):"");}
function renderConsole(upto,partial){var html="";
for(var i=0;i<upto;i++){var L=lines[i];html+='<span class="p">'+L[0]+"</span>"+L[1];
if(L[2]){var c=L[2].split(":");html+='<span class="'+c[0]+'">'+c.slice(1).join(":")+"</span>";}html+="\n";}
if(partial!=null&&upto<lines.length){html+='<span class="p">'+lines[upto][0]+"</span>"+fullOf(lines[upto]).slice(0,partial);}
con.innerHTML=html;}
if(reduced){renderConsole(lines.length,null);}else{var li=0,ci=0;
(function type(){if(li>=lines.length){renderConsole(lines.length,null);return;}
ci+=2;if(ci>=fullOf(lines[li]).length){li++;ci=0;renderConsole(li,0);setTimeout(type,260);}
else{renderConsole(li,ci);setTimeout(type,22);}})();}
function animateCount(el){var end=+el.getAttribute("data-count"),t0=null;
function step(t){if(!t0)t0=t;var p=Math.min((t-t0)/1300,1);el.textContent=Math.round(end*(1-Math.pow(1-p,3)));if(p<1)requestAnimationFrame(step);}
if(reduced)el.textContent=end;else requestAnimationFrame(step);}
var io=new IntersectionObserver(function(entries){entries.forEach(function(en){if(!en.isIntersecting)return;
en.target.classList.add("in");
en.target.querySelectorAll("[data-count]").forEach(animateCount);
en.target.querySelectorAll(".bar i").forEach(function(b){b.style.width=b.getAttribute("data-w")+"%";});
io.unobserve(en.target);});},{threshold:0,rootMargin:"0px 0px 12% 0px"});
document.querySelectorAll(".reveal").forEach(function(el){io.observe(el);});
/* safety: never leave content hidden if observer misses */
setTimeout(function(){document.querySelectorAll(".reveal:not(.in)").forEach(function(el){
var r=el.getBoundingClientRect();if(r.top<window.innerHeight*1.6)el.classList.add("in");});},1600);
setTimeout(function(){document.querySelectorAll(".bar i").forEach(function(b){b.style.width=b.getAttribute("data-w")+"%";});},700);
window.addEventListener("scroll",function(){document.querySelectorAll(".reveal:not(.in)").forEach(function(el){
var r=el.getBoundingClientRect();if(r.top<window.innerHeight*0.94){el.classList.add("in");
el.querySelectorAll(".bar i").forEach(function(b){b.style.width=b.getAttribute("data-w")+"%";});}});},{passive:true});
var heroStats=document.querySelector(".stats");if(heroStats)io.observe(heroStats);
document.querySelectorAll(".filters button").forEach(function(btn){btn.addEventListener("click",function(){
document.querySelectorAll(".filters button").forEach(function(b){b.classList.remove("active");});
btn.classList.add("active");var f=btn.getAttribute("data-f");
document.querySelectorAll(".proj").forEach(function(card){card.classList.toggle("hide",f!=="all"&&card.getAttribute("data-cat")!==f);});
document.querySelectorAll("#projTableWrap tbody tr").forEach(function(row){row.classList.toggle("hidden",f!=="all"&&row.getAttribute("data-cat")!==f);});});});
var chat=document.getElementById("chat"),btn=document.getElementById("jarvisBtn"),msgs=document.getElementById("msgs"),
form=document.getElementById("chatForm"),input=document.getElementById("chatInput"),voiceBtn=document.getElementById("voiceBtn");
var voice=false,greeted=false;
function speak(text){if(voice&&"speechSynthesis" in window){speechSynthesis.cancel();
var u=new SpeechSynthesisUtterance(text.replace(/J\.A\.R\.V\.I\.S\./g,"Jarvis"));u.rate=1.02;speechSynthesis.speak(u);}}
function say(text,who){var d=document.createElement("div");d.className="msg "+who;d.textContent=text;
msgs.appendChild(d);msgs.scrollTop=msgs.scrollHeight;if(who==="bot")speak(text);}
function go(id){var el=document.getElementById(id);if(el)setTimeout(function(){el.scrollIntoView({behavior:reduced?"auto":"smooth"});},450);}
/* OpenUI-style generative UI (demo, no key): answers render as live cards, charts and actions */
function el(tag,cls,text){var n=document.createElement(tag);if(cls)n.className=cls;if(text!=null)n.textContent=text;return n;}
function chipRow(list){var row=el("div","chips");list.forEach(function(c){row.appendChild(el("span","chip",c));});return row;}
function askBtn(label,query,primary){var b=el("button","gen-btn"+(primary?" primary":""),label);b.type="button";
b.addEventListener("click",function(){say(query,"me");setTimeout(function(){answer(query);},280);});return b;}
function linkBtn(label,href,primary){var a=el("a","gen-btn"+(primary?" primary":""),label);a.href=href;a.target="_blank";a.rel="noopener";return a;}
function genCard(label,title,sub,build,speech,gotoId){
var holder=el("div","msg bot");var t=el("span","typing","Working on it ");
t.appendChild(el("i"));t.appendChild(el("i"));t.appendChild(el("i"));holder.appendChild(t);
msgs.appendChild(holder);msgs.scrollTop=msgs.scrollHeight;
setTimeout(function(){var card=el("div","msg gen");
card.appendChild(el("div","gen-head",label));card.appendChild(el("div","gen-title",title));
if(sub)card.appendChild(el("p","gen-sub",sub));build(card);
holder.replaceWith(card);msgs.scrollTop=msgs.scrollHeight;
requestAnimationFrame(function(){card.querySelectorAll(".chart-bar i").forEach(function(bar){
bar.style.width=bar.getAttribute("data-w")+"%";});});
speak(speech);if(gotoId)go(gotoId);},reduced?60:680);}
function miniCard(parent,kind,title,text,chips){var c=el("div","mini-card");
c.appendChild(el("p","kind",kind));c.appendChild(el("h4",null,title));c.appendChild(el("p",null,text));
if(chips)c.appendChild(chipRow(chips));parent.appendChild(c);return c;}
function projectsCard(card){
miniCard(card,"Android App · Featured","ReelVault","Save Instagram reels with automatic Gemini AI analysis — what the video tells, all points, exact links, screenshots and an organised library. Separate library per user, cloud sync, 36 MB APK, submitted to Orion Store.",["GEMINI AI","CLERK","APPWRITE"]);
miniCard(card,"Android App","Push-Up Coach","Camera-based tracker that counts correct reps through body coordination points, with voice corrections, records and a full workout report.",["ANDROID","CAMERA TRACKING","VOICE FEEDBACK"]);
miniCard(card,"Internship Work","PetroByte","Production ReactJS interfaces at BeanByte Softwares, Jaipur — RESTful APIs via Axios, with DTOs and validation schemas.",["REACTJS","AXIOS","REST APIs"]);
miniCard(card,"Open Source · Learning","Social App Lab","Clean-room study of how a large social app behaves, then building an original open-source version from scratch, phase by phase.",["SYSTEM DESIGN","OPEN SOURCE"]);
var acts=el("div","gen-actions");
acts.appendChild(linkBtn("ReelVault APK v1.0.0 ↗","https://github.com/ankitkumartakhar02/reelvault-releases/releases/tag/v1.0.0",true));
acts.appendChild(askBtn("See his skills","What are his skills?"));card.appendChild(acts);}
function skillsCard(card){
[["ReactJS",88],["JavaScript",85],["HTML5 · CSS3",90],["REST APIs · Axios",84],["Android Apps",76],["Git & GitHub",82]].forEach(function(row){
var r=el("div","chart-row");r.appendChild(el("span",null,row[0]));
var bar=el("div","chart-bar");var fill=el("i");fill.setAttribute("data-w",row[1]);bar.appendChild(fill);r.appendChild(bar);
r.appendChild(el("b",null,row[1]+"%"));card.appendChild(r);});
card.appendChild(chipRow(["DTOs","VALIDATION SCHEMAS","RESPONSIVE UI","CAMERA TRACKING"]));
var acts=el("div","gen-actions");acts.appendChild(askBtn("Show projects","What are his projects?",true));
acts.appendChild(askBtn("Experience","Tell me about his experience"));card.appendChild(acts);}
function experienceCard(card){var tl=el("div","gen-tl");
[["20 MAY — 18 JULY 2026 · 45 DAYS","Frontend SDE Intern — BeanByte Softwares, Jaipur","ReactJS interfaces for PetroByte; RESTful API integration with Axios, DTOs and validation schemas."],
["2026 — PRESENT","Push-Up Coach — Creator & Developer","Designed and built a camera-based Android fitness app end to end, tested on a real phone, code on GitHub."],
["B.TECH · CSE","Government Engineering College, Bharatpur","Computer Science and Engineering, with a builder's mindset — classroom concepts applied to real products."]]
.forEach(function(item){var d=el("div");d.appendChild(el("p","when",item[0]));
d.appendChild(el("h4",null,item[1]));d.appendChild(el("p",null,item[2]));tl.appendChild(d);});
card.appendChild(tl);
var acts=el("div","gen-actions");acts.appendChild(askBtn("Contact him","How can I contact him?",true));card.appendChild(acts);}
function contactCard(card){
miniCard(card,"Status","Open to frontend opportunities","Internships, projects, or a good tech conversation — his code and projects live on GitHub.",["BHARATPUR, INDIA","HINDI · ENGLISH"]);
var acts=el("div","gen-actions");
acts.appendChild(linkBtn("GitHub ↗","https://github.com/ankitkumartakhar02",true));
acts.appendChild(askBtn("View projects first","What are his projects?"));card.appendChild(acts);}
function profileCard(card){
var stats=el("div","gen-stats");
[["45","days · industry internship"],["4+","projects built & learning"],["ReactJS","core frontend stack"]].forEach(function(s){
var d=el("div");d.appendChild(el("b",null,s[0]));d.appendChild(el("span",null,s[1]));stats.appendChild(d);});
card.appendChild(stats);
var acts=el("div","gen-actions");acts.appendChild(askBtn("Projects","What are his projects?",true));
acts.appendChild(askBtn("Skills chart","What are his skills?"));card.appendChild(acts);}
function servicesCard(card){
miniCard(card,"Service / 01","Web interfaces in React","Clean, responsive, fast frontends that feel good on phone and desktop alike.",null);
miniCard(card,"Service / 02","API-connected frontends","REST integration with Axios, structured DTOs and validation — reliable when real data flows in.",null);
miniCard(card,"Service / 03","App prototypes that ship","From idea to a working app on a real phone, with honest testing and iteration.",null);
var acts=el("div","gen-actions");acts.appendChild(askBtn("Start a conversation","How can I contact him?",true));card.appendChild(acts);}
function helpCard(card){
var acts=el("div","gen-actions");
acts.appendChild(askBtn("Project cards","What are his projects?",true));
acts.appendChild(askBtn("Skills chart","What are his skills?"));
acts.appendChild(askBtn("Experience timeline","Tell me about his experience"));
acts.appendChild(askBtn("Dashboard","Show me a dashboard"));
acts.appendChild(askBtn("Compare table","Compare his projects"));
acts.appendChild(askBtn("FAQ","Frequently asked questions"));
acts.appendChild(askBtn("Why Ankit?","Why should we hire him?"));
acts.appendChild(askBtn("Contact card","How can I contact him?"));card.appendChild(acts);}
/* ---- More OpenUI: one component renderer for the Lab, page views and chat ---- */
var PROJECTS=[
{name:"ReelVault",kind:"Android App · Featured",cat:"mobile",stack:"React Native · Gemini AI · Clerk · Appwrite · Resend",status:"Released · APK v1.0.0 · Orion submitted",href:"https://github.com/ankitkumartakhar02/reelvault-releases/releases/tag/v1.0.0"},
{name:"Push-Up Coach",kind:"Android App",cat:"mobile",stack:"Android · Camera tracking · Voice feedback",status:"Shipped · APK + GitHub",href:"https://github.com/ankitkumartakhar02/push-up-coach"},
{name:"PetroByte",kind:"Internship Work",cat:"web",stack:"ReactJS · Axios · REST APIs · DTOs",status:"Production work · BeanByte, Jaipur"},
{name:"Social App Lab",kind:"Open Source · Learning",cat:"lab",stack:"System design · Clean-room build",status:"In progress · Phase 1 blueprint"}];
var SKILLS6=[["ReactJS",88],["JavaScript",85],["HTML5 · CSS3",90],["REST APIs · Axios",84],["Android Apps",76],["Git & GitHub",82]];
var FAQS=[
["What is Ankit studying?","B.Tech in Computer Science and Engineering at Government Engineering College, Bharatpur, Rajasthan — with a builder's mindset: classroom concepts applied to internships, apps and open-source learning projects."],
["What did he do at BeanByte?","A 45-day Frontend SDE internship (20 May – 18 July 2026) at BeanByte Softwares, Jaipur, building ReactJS interfaces for the PetroByte project and integrating RESTful APIs with Axios, DTOs and validation schemas."],
["What is ReelVault?","His featured Android app: save Instagram reels and get automatic Gemini AI analysis — what the video tells, what it is used for, all points, exact project links and screenshots, organised into library sections. Separate library for every user, cloud sync, email reminders, 36 MB APK released publicly and submitted to Orion Store (review pending)."],
["What is Push-Up Coach?","His own camera-based Android app: it tracks body coordination points, counts correct-form push-up reps, gives voice corrections, and keeps records with a full workout report. Tested on a real phone and shared as an installable APK."],
["Is he open to opportunities?","Yes — frontend internships, projects, or a good tech conversation. His code and projects live on GitHub."],
["How can I work with him?","Use the hire-brief form in the Explore section to draft a ready-to-send message, or reach him through GitHub. He is open to frontend internships and projects."]];
function stageBtn(label,intent,primary){var b=el("button","gen-btn"+(primary?" primary":""),label);b.type="button";
b.addEventListener("click",function(){renderStage(intent,true);});return b;}
function makeTable(headers,rows,compact,cats){var table=el("table","gen-table"+(compact?" compact":""));
var thead=el("thead"),htr=el("tr");headers.forEach(function(h){htr.appendChild(el("th",null,h));});
thead.appendChild(htr);table.appendChild(thead);var tbody=el("tbody");
rows.forEach(function(row,i){var tr=el("tr");if(cats)tr.setAttribute("data-cat",cats[i]);
row.forEach(function(cell,j){var td=el("td");td.setAttribute("data-label",headers[j]);
if(cell&&cell.pill){td.appendChild(el("span","pill",cell.pill));}
else if(cell&&cell.href){var a=el("a",null,cell.text);a.href=cell.href;a.target="_blank";a.rel="noopener";td.appendChild(a);}
else td.textContent=cell;tr.appendChild(td);});tbody.appendChild(tr);});
table.appendChild(tbody);return table;}
function kvList(pairs){var dl=el("dl","kv");pairs.forEach(function(p){var d=el("div");
d.appendChild(el("dt",null,p[0]));d.appendChild(el("dd",null,p[1]));dl.appendChild(d);});return dl;}
function statRow(parent){var stats=el("div","gen-stats");
[["45","days · industry internship"],["3+","projects built & learning"],["ReactJS","core frontend stack"]].forEach(function(s){
var d=el("div");d.appendChild(el("b",null,s[0]));d.appendChild(el("span",null,s[1]));stats.appendChild(d);});
parent.appendChild(stats);}
function faqList(parent){var wrap=el("div","faq");FAQS.forEach(function(f,i){var d=el("details");
if(i===0)d.open=true;d.appendChild(el("summary",null,f[0]));d.appendChild(el("p",null,f[1]));wrap.appendChild(d);});
parent.appendChild(wrap);}
function skillBars(parent){SKILLS6.forEach(function(row){var r=el("div","chart-row");
r.appendChild(el("span",null,row[0]));var bar=el("div","chart-bar");var fill=el("i");
fill.setAttribute("data-w",row[1]);bar.appendChild(fill);r.appendChild(bar);
r.appendChild(el("b",null,row[1]+"%"));parent.appendChild(r);});}
function timelineList(parent){var tl=el("div","gen-tl");
[["20 MAY — 18 JULY 2026 · 45 DAYS","Frontend SDE Intern — BeanByte Softwares, Jaipur","ReactJS interfaces for PetroByte; RESTful API integration with Axios, DTOs and validation schemas."],
["2026 — PRESENT","Push-Up Coach — Creator & Developer","Designed and built a camera-based Android fitness app end to end, tested on a real phone, code on GitHub."],
["B.TECH · CSE","Government Engineering College, Bharatpur","Computer Science and Engineering, with a builder's mindset — classroom concepts applied to real products."]]
.forEach(function(item){var d=el("div");d.appendChild(el("p","when",item[0]));
d.appendChild(el("h4",null,item[1]));d.appendChild(el("p",null,item[2]));tl.appendChild(d);});
parent.appendChild(tl);}
function buildDashboard(parent){statRow(parent);
parent.appendChild(kvList([["Subject","Ankit Kumar — Frontend Developer"],["Base","Bharatpur, India · Hindi & English"],
["Focus","ReactJS interfaces · REST APIs · Android"],["Status","Open to frontend opportunities"]]));
miniCard(parent,"Latest build","ReelVault","AI-powered reel analysis with all points, exact links and an organised library — public APK v1.0.0, submitted to Orion Store.",["GEMINI AI","APPWRITE","CLERK"]);
var acts=el("div","gen-actions");acts.appendChild(stageBtn("Compare projects","compare",true));
acts.appendChild(stageBtn("Hire brief form","brief"));acts.appendChild(linkBtn("GitHub ↗","https://github.com/ankitkumartakhar02"));
parent.appendChild(acts);}
function buildCompare(parent){
parent.appendChild(makeTable(["Project","Type","Built with","Status"],
PROJECTS.map(function(p){return [p.href?{text:p.name+" ↗",href:p.href}:p.name,p.kind,p.stack,{pill:p.status}];}),false));
var acts=el("div","gen-actions");acts.appendChild(stageBtn("Skills chart","skills",true));
acts.appendChild(stageBtn("Back to dashboard","dashboard"));parent.appendChild(acts);}
function buildSkills(parent){skillBars(parent);
parent.appendChild(chipRow(["DTOs","VALIDATION SCHEMAS","RESPONSIVE UI","CAMERA TRACKING"]));
var acts=el("div","gen-actions");acts.appendChild(stageBtn("Compare projects","compare",true));
acts.appendChild(stageBtn("Timeline","timeline"));parent.appendChild(acts);}
function buildTimeline(parent){timelineList(parent);
var acts=el("div","gen-actions");acts.appendChild(stageBtn("Hire brief form","brief",true));
acts.appendChild(stageBtn("FAQ","faq"));parent.appendChild(acts);}
function buildFaq(parent){faqList(parent);
var acts=el("div","gen-actions");acts.appendChild(stageBtn("Hire brief form","brief",true));
acts.appendChild(linkBtn("GitHub ↗","https://github.com/ankitkumartakhar02"));parent.appendChild(acts);}
function buildBrief(parent){
var grid=el("div","brief-grid");
function field(labelText,control,wide){var lab=el("label",wide?"wide":null);
lab.appendChild(el("span",null,labelText));lab.appendChild(control);grid.appendChild(lab);return control;}
var need=el("select");["Frontend internship","React web app / interface","API-connected frontend","App prototype","Other project"].forEach(function(o){need.appendChild(el("option",null,o));});
field("I need help with",need);
var when=el("select");["Flexible","This month","Next 1–3 months","Just exploring"].forEach(function(o){when.appendChild(el("option",null,o));});
field("Timeline",when);
var details=el("textarea");details.placeholder="A line or two about the role or project…";
field("Details",details,true);parent.appendChild(grid);
var acts=el("div","gen-actions");var gen=el("button","gen-btn primary","Generate my brief");gen.type="button";
acts.appendChild(gen);parent.appendChild(acts);
var out=el("div","hidden");out.id="briefOut";parent.appendChild(out);
gen.addEventListener("click",function(){
var text="Hi Ankit, I have a "+need.value.toLowerCase()+" opportunity/project. Timeline: "+when.value.toLowerCase()+"."+
(details.value.trim()?" Details: "+details.value.trim():"")+" Saw your portfolio — ReelVault and the PetroByte internship work stood out. Let's talk!";
out.textContent="";var ta=el("textarea");ta.id="briefText";ta.readOnly=true;ta.value=text;
ta.setAttribute("aria-label","Your hire brief");out.appendChild(ta);
var row=el("div","gen-actions");var copy=el("button","gen-btn primary","Copy brief");copy.type="button";
copy.addEventListener("click",function(){
function done(ok){copy.textContent=ok?"Copied ✓":"Select the text to copy";setTimeout(function(){copy.textContent="Copy brief";},2200);}
if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(text).then(function(){done(true);},function(){ta.select();done(false);});}
else{ta.select();done(false);}});
row.appendChild(copy);row.appendChild(linkBtn("Open his GitHub ↗","https://github.com/ankitkumartakhar02"));
out.appendChild(row);out.classList.remove("hidden");out.scrollIntoView({behavior:reduced?"auto":"smooth",block:"nearest"});});}
function buildMenu(parent){
miniCard(parent,"Try a prompt","“Compare his projects”","Or tap an option below to explore his work.",null);
var acts=el("div","gen-actions");
acts.appendChild(stageBtn("Dashboard","dashboard",true));acts.appendChild(stageBtn("Compare projects","compare"));
acts.appendChild(stageBtn("Skills chart","skills"));acts.appendChild(stageBtn("Timeline","timeline"));
acts.appendChild(stageBtn("FAQ","faq"));acts.appendChild(stageBtn("Hire brief form","brief"));
parent.appendChild(acts);}
var OUI={
dashboard:{label:"DASHBOARD",title:"Ankit Kumar — at a glance",sub:"Profile, status and latest build at a glance.",build:buildDashboard,
spec:["{",'  "component": "Dashboard",','  "props": { "subject": "Ankit Kumar", "status": "open-to-frontend" },','  "children": ["StatRow", "StatusList", "ProjectHighlight", "ActionBar"]',"}"].join("\n")},
compare:{label:"COMPARISON TABLE",title:"Projects, compared",sub:"The same three projects, side by side.",build:buildCompare,
spec:["{",'  "component": "ComparisonTable",','  "props": { "columns": ["Project", "Type", "Built with", "Status"] },','  "rows": "projects[3]",','  "children": ["ActionBar"]',"}"].join("\n")},
skills:{label:"SKILLS CHART",title:"Core stack, charted",sub:"Frontend-first, API-connected, and comfortable shipping Android too.",build:buildSkills,
spec:["{",'  "component": "BarChart",','  "props": { "title": "Core stack", "unit": "%" },','  "data": "skills[6]",','  "children": ["ChipRow", "ActionBar"]',"}"].join("\n")},
timeline:{label:"TIMELINE",title:"Experience & education",sub:"The road so far — industry training, a product of his own, and the degree underneath.",build:buildTimeline,
spec:["{",'  "component": "Timeline",','  "items": ["BeanByte internship", "ReelVault", "Push-Up Coach", "B.Tech CSE"],','  "children": ["ActionBar"]',"}"].join("\n")},
faq:{label:"FAQ ACCORDION",title:"Frequently asked questions",sub:"Tap a question to expand it.",build:buildFaq,
spec:["{",'  "component": "Accordion",','  "items": "faqs[5]",','  "props": { "firstOpen": true },','  "children": ["ActionBar"]',"}"].join("\n")},
brief:{label:"HIRE BRIEF",title:"Build your hire brief",sub:"Pick what you need — the form generates a ready-to-send message. Nothing is submitted anywhere; you copy it and send it your way.",build:buildBrief,
spec:["{",'  "component": "BriefForm",','  "fields": ["need:Select", "timeline:Select", "details:Textarea"],','  "onGenerate": "BriefCard + CopyButton + GitHubLink"',"}"].join("\n")},
menu:{label:"EXPLORE",title:"Explore my work",sub:"Try one of these views:",build:buildMenu,
spec:["{",'  "component": "PromptMenu",','  "children": ["Dashboard", "ComparisonTable", "BarChart", "Timeline", "Accordion", "BriefForm"]',"}"].join("\n")}};
var ouiStage=document.getElementById("ouiStage"),ouiSpec=document.getElementById("ouiSpec"),ouiToken=0;
function buildStage(intent){var meta=OUI[intent]||OUI.menu;ouiStage.textContent="";
ouiStage.appendChild(el("div","gen-head",meta.label));
ouiStage.appendChild(el("div","gen-title",meta.title));
ouiStage.appendChild(el("p","gen-sub",meta.sub));meta.build(ouiStage);
if(ouiSpec)ouiSpec.textContent=meta.spec;
document.querySelectorAll("[data-oui]").forEach(function(b){b.classList.toggle("active",b.getAttribute("data-oui")===intent);});
ouiStage.classList.remove("stage-in");void ouiStage.offsetWidth;ouiStage.classList.add("stage-in");
requestAnimationFrame(function(){ouiStage.querySelectorAll(".chart-bar i").forEach(function(bar){
bar.style.width=bar.getAttribute("data-w")+"%";});});}
function renderStage(intent,animate){var token=++ouiToken;
if(!animate||reduced){buildStage(intent);return;}
ouiStage.textContent="";var t=el("span","typing","Working on it ");
t.appendChild(el("i"));t.appendChild(el("i"));t.appendChild(el("i"));ouiStage.appendChild(t);
setTimeout(function(){if(token===ouiToken)buildStage(intent);},520);}
function matchOui(q){var s=q.toLowerCase();
if(/dashboard|overview|summary|profile|who|about/.test(s))return "dashboard";
if(/compare|table|vs|project|built|app|push|petro/.test(s))return "compare";
if(/skill|stack|tech|chart|react|language/.test(s))return "skills";
if(/timeline|experience|intern|job|college|education|journey/.test(s))return "timeline";
if(/faq|question|ask/.test(s))return "faq";
if(/hire|brief|form|contact|reach|opportunit/.test(s))return "brief";
return "menu";}
document.querySelectorAll("[data-oui]").forEach(function(b){b.addEventListener("click",function(){
renderStage(b.getAttribute("data-oui"),true);});});
var ouiForm=document.getElementById("ouiForm"),ouiInput=document.getElementById("ouiInput");
ouiForm.addEventListener("submit",function(e){e.preventDefault();var q=ouiInput.value.trim();
renderStage(q?matchOui(q):"menu",true);});

buildStage("dashboard");
/* Page-level generated views: projects as table, skills as gauges */
var projTableWrap=document.getElementById("projTableWrap"),projGrid=document.getElementById("projGrid");
projTableWrap.appendChild(el("div","gen-head","PROJECTS TABLE"));
projTableWrap.appendChild(makeTable(["Project","Type","Built with","Status"],
PROJECTS.map(function(p){return [p.href?{text:p.name+" ↗",href:p.href}:p.name,p.kind,p.stack,{pill:p.status}];}),
false,PROJECTS.map(function(p){return p.cat;})));
document.querySelectorAll("[data-proj-view]").forEach(function(b){b.addEventListener("click",function(){
document.querySelectorAll("[data-proj-view]").forEach(function(x){x.classList.remove("active");});
b.classList.add("active");var table=b.getAttribute("data-proj-view")==="table";
projGrid.classList.toggle("hidden",table);projTableWrap.classList.toggle("hidden",!table);});});
var skillGauges=document.getElementById("skillGauges");
SKILLS6.forEach(function(s){var g=el("div","gauge");var ring=el("div","gauge-ring");
var svg=document.createElementNS("http://www.w3.org/2000/svg","svg");
svg.setAttribute("viewBox","0 0 96 96");svg.setAttribute("aria-hidden","true");
["track","fill"].forEach(function(cls){var c=document.createElementNS("http://www.w3.org/2000/svg","circle");
c.setAttribute("class",cls);c.setAttribute("cx","48");c.setAttribute("cy","48");c.setAttribute("r","40");
if(cls==="fill")c.setAttribute("data-pct",s[1]);svg.appendChild(c);});
ring.appendChild(svg);
ring.appendChild(el("b",null,s[1]+"%"));g.appendChild(ring);g.appendChild(el("span",null,s[0]));
skillGauges.appendChild(g);});
document.querySelectorAll("[data-skill-view]").forEach(function(b){b.addEventListener("click",function(){
document.querySelectorAll("[data-skill-view]").forEach(function(x){x.classList.remove("active");});
b.classList.add("active");var gauges=b.getAttribute("data-skill-view")==="gauges";
document.querySelectorAll(".skill-group").forEach(function(g){g.classList.toggle("hidden",gauges);});
skillGauges.classList.toggle("hidden",!gauges);
if(gauges)requestAnimationFrame(function(){skillGauges.querySelectorAll(".fill").forEach(function(c){
c.style.strokeDashoffset=String(251.3*(1-(+c.getAttribute("data-pct"))/100));});});});});
/* New chat components */
function dashboardCard(card){statRow(card);
card.appendChild(kvList([["Base","Bharatpur, India"],["Focus","ReactJS · REST APIs · Android"],["Status","Open to frontend opportunities"]]));
var acts=el("div","gen-actions");acts.appendChild(askBtn("Compare projects","Compare his projects",true));
acts.appendChild(askBtn("FAQ","Frequently asked questions"));card.appendChild(acts);}
function compareCard(card){
card.appendChild(makeTable(["Project","Built with","Status"],
PROJECTS.map(function(p){return [p.name,p.stack,{pill:p.status.split(" · ")[0]}];}),true));
var acts=el("div","gen-actions");
acts.appendChild(linkBtn("ReelVault APK ↗","https://github.com/ankitkumartakhar02/reelvault-releases/releases/tag/v1.0.0",true));
acts.appendChild(askBtn("Skills chart","What are his skills?"));card.appendChild(acts);}
function faqCard(card){faqList(card);
var acts=el("div","gen-actions");acts.appendChild(askBtn("Contact him","How can I contact him?",true));card.appendChild(acts);}
function whyCard(card){
miniCard(card,"Shipped, not just studied","A real product on real phones","ReelVault was built end to end — AI analysis, login, cloud sync, email reminders — tested on a device, released as a public APK and submitted to Orion Store.",null);
miniCard(card,"Production experience","Internship at BeanByte, Jaipur","45 days building ReactJS interfaces for PetroByte and integrating RESTful APIs with Axios, DTOs and validation.",null);
miniCard(card,"Builder's mindset","Learns by building","From a clean-room social app lab to everyday-problem products for India — he understands how great apps work under the hood.",null);
var acts=el("div","gen-actions");acts.appendChild(askBtn("Contact him","How can I contact him?",true));
acts.appendChild(askBtn("See projects","What are his projects?"));card.appendChild(acts);}
function roadmapCard(card){
miniCard(card,"Now","ReelVault — production & growth","Taking ReelVault to all users: production setup, Orion Store review, and making reel analysis faster and smarter.",null);
miniCard(card,"Next","Social App Lab — Phase 1","Building his own original open-source social app from the clean-room blueprint, phase by phase.",null);
miniCard(card,"Open to","Frontend opportunities","Internships and projects where ReactJS interfaces meet real APIs.",null);
var acts=el("div","gen-actions");acts.appendChild(askBtn("Contact him","How can I contact him?",true));card.appendChild(acts);}
function answer(q){var s=q.toLowerCase();
if(/openui|demo|generative|card ui/.test(s)){
genCard("EXPLORE","Explore Ankit's work","Ask about his projects, skills, experience or services — or tap an option below.",helpCard,"Happy to help, sir. Ask about projects, skills, experience, or how to reach him.",null);}
else if(/dashboard|overview|summary|at a glance/.test(s)){
genCard("DASHBOARD","Ankit Kumar — at a glance","Profile, status and focus, composed as one dashboard.",dashboardCard,"Dashboard rendered, sir: 45-day internship, four plus projects, ReactJS core stack, open to frontend opportunities.",null);}
else if(/compare|table|versus| vs /.test(s)){
genCard("COMPARISON TABLE","Projects, compared","Same projects, side by side.",compareCard,"Comparison table rendered, sir: ReelVault, Push-Up Coach, PetroByte, and the Social App Lab side by side.","projects");}
else if(/faq|frequently|common question/.test(s)){
genCard("FAQ ACCORDION","Frequently asked questions","Tap a question to expand it.",faqCard,"FAQ rendered, sir. Tap any question to expand the answer.",null);}
else if(/why|hire him|choose|strength|stand out/.test(s)){
genCard("WHY ANKIT","Why Ankit stands out","Shipped product, production internship, builder's mindset.",whyCard,"Three reasons, sir: a shipped Android product, production internship experience at BeanByte, and a builder's mindset.","about");}
else if(/roadmap|future|goal|next|plan|working on|currently/.test(s)){
genCard("ROADMAP","What he's building next","Now, next, and open to — rendered as cards.",roadmapCard,"Roadmap rendered, sir: building ReelVault, improving Push-Up Coach, and open to frontend opportunities.",null);}
else if(/project|built|app|reel|vault|push|petro|work/.test(s)&&!/experience|intern|job/.test(s)){
genCard("PROJECTS","Things Ankit has built","Four highlights, rendered as live cards — tap through to the code or keep exploring.",projectsCard,"Four highlights, sir: ReelVault, Push-Up Coach, PetroByte, and the Social App Lab. Cards rendered for you.","projects");}
else if(/skill|stack|tech|react|language|know/.test(s)){
genCard("SKILLS CHART","Core stack, charted","Frontend-first, API-connected, and comfortable shipping Android too.",skillsCard,"Core stack charted for you, sir: ReactJS, JavaScript, HTML and CSS, REST APIs with Axios, and Android.","about");}
else if(/experience|intern|job|beanbyte|college|education|study|degree/.test(s)){
genCard("TIMELINE","Experience & education","The road so far — industry training, a product of his own, and the degree underneath.",experienceCard,"Timeline rendered, sir: BeanByte internship in Jaipur, Push-Up Coach, and B.Tech CSE at GEC Bharatpur.","experience");}
else if(/contact|hire|reach|github|email|talk|opportunit/.test(s)){
genCard("CONTACT","Let's build something great","One tap to his GitHub — or inspect the projects first.",contactCard,"He is open to frontend opportunities, sir. GitHub button ready on the card.","contact");}
else if(/who|about|ankit|himself|background|profile/.test(s)){
genCard("PROFILE","Ankit Kumar — Frontend Developer","B.Tech CSE student at Government Engineering College, Bharatpur. Student by day, builder by obsession.",profileCard,"Ankit Kumar: B.Tech CSE student at GEC Bharatpur, frontend developer, builder of ReelVault and Push-Up Coach.","about");}
else if(/service|help|offer|do for|freelance/.test(s)){
genCard("SERVICES","How he can help","Three services, ready when you are.",servicesCard,"Three services on offer, sir: React web interfaces, API-connected frontends, and app prototypes that ship.","services");}
else if(/hello|hi|hey|namaste/.test(s)){
genCard("J.A.R.V.I.S. · ONLINE","Good day, sir","Ask in your own words, or tap below to explore Ankit's work.",helpCard,"Good day. Ask me about Ankit's projects, skills, experience, or how to reach him.",null);}
else{genCard("BRIEFING MENU","Explore Ankit's work","Try projects, skills, experience, services or contact.",helpCard,"I can brief you with project cards, a skills chart, an experience timeline, or a contact card.",null);}}
btn.addEventListener("click",function(){var open=chat.classList.toggle("open");btn.setAttribute("aria-expanded",String(open));
if(open){if(!greeted){greeted=true;say("Good day. J.A.R.V.I.S. online — ask about Ankit's projects, skills, experience, or just say “dashboard”.","bot");}input.focus();}});
document.getElementById("closeChat").addEventListener("click",function(){chat.classList.remove("open");btn.setAttribute("aria-expanded","false");
if("speechSynthesis" in window)speechSynthesis.cancel();});
voiceBtn.addEventListener("click",function(){voice=!voice;voiceBtn.textContent=voice?"VOICE ON":"VOICE OFF";
voiceBtn.setAttribute("aria-pressed",String(voice));
if(!voice&&"speechSynthesis" in window)speechSynthesis.cancel();
if(voice)say("Voice replies enabled.","bot");});
document.querySelectorAll(".quick button").forEach(function(b){b.addEventListener("click",function(){
say(b.getAttribute("data-q"),"me");setTimeout(function(){answer(b.getAttribute("data-q"));},300);});});

/* OpenUI established across the page: registry, hero prompts, service/contact actions */
function gotoOui(intent){renderStage(intent,true);
document.getElementById("explore").scrollIntoView({behavior:reduced?"auto":"smooth"});}
document.querySelectorAll("[data-hero-oui]").forEach(function(b){
b.addEventListener("click",function(){
gotoOui(b.getAttribute("data-hero-oui"));});});
function gotoBrief(service){gotoOui("brief");
setTimeout(function(){var sel=ouiStage.querySelector("select");
if(sel&&service){sel.value=service;}},reduced?90:620);}
document.querySelectorAll("[data-brief-service]").forEach(function(b){
b.addEventListener("click",function(){gotoBrief(b.getAttribute("data-brief-service"));});});
document.querySelectorAll("[data-goto-brief]").forEach(function(b){
b.addEventListener("click",function(){gotoBrief(null);});});

/* Experience as a generated table */
var expTableWrap=document.getElementById("expTableWrap"),expTimeline=document.getElementById("expTimeline");
expTableWrap.appendChild(el("div","gen-head","EXPERIENCE TABLE"));
expTableWrap.appendChild(makeTable(["When","Role","Where","Highlight"],[
["20 May – 18 July 2026 · 45 days","Frontend SDE Intern","BeanByte Softwares, Jaipur","ReactJS interfaces for PetroByte; REST APIs via Axios, DTOs, validation"],
["2026 — Present","Push-Up Coach — Creator","Personal product · Android","Camera-based rep counting, voice corrections, records & reports"],
["B.Tech · CSE","Computer Science & Engineering","GEC Bharatpur, Rajasthan","Builder's mindset — concepts applied to real products"]],false));
document.querySelectorAll("[data-exp-view]").forEach(function(b){b.addEventListener("click",function(){
document.querySelectorAll("[data-exp-view]").forEach(function(x){x.classList.remove("active");});
b.classList.add("active");var table=b.getAttribute("data-exp-view")==="table";
expTimeline.classList.toggle("hidden",table);expTableWrap.classList.toggle("hidden",!table);});});
/* Nav active state */
var navIO=new IntersectionObserver(function(entries){entries.forEach(function(en){
if(!en.isIntersecting)return;
document.querySelectorAll(".nav-links a").forEach(function(a){
a.classList.toggle("active",a.getAttribute("href")==="#"+en.target.id);});});},
{rootMargin:"-38% 0px -55% 0px"});
["about","projects","experience","services","explore","contact"].forEach(function(id){
var elx=document.getElementById(id);if(elx)navIO.observe(elx);});
form.addEventListener("submit",function(e){e.preventDefault();var q=input.value.trim();if(!q)return;
say(q,"me");input.value="";setTimeout(function(){answer(q);},320);});

/* Colour palettes (MaxiBestOf-style curated themes) + Details-style nav search */
document.querySelectorAll("[data-palette]").forEach(function(b){b.addEventListener("click",function(){
document.querySelectorAll("[data-palette]").forEach(function(x){x.classList.remove("active");});
b.classList.add("active");
document.documentElement.setAttribute("data-palette",b.getAttribute("data-palette"));});});
var navSearch=document.getElementById("navSearch");
if(navSearch)navSearch.addEventListener("click",function(){
document.getElementById("explore").scrollIntoView({behavior:reduced?"auto":"smooth"});
setTimeout(function(){ouiInput.focus();},reduced?60:650);});
})();
