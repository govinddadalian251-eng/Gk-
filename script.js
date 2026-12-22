import { auth, db } from "./firebase.js";
import { createUserWithEmailAndPassword, signInWithEmailAndPassword, onAuthStateChanged, signOut, updateProfile } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import { doc, getDoc, setDoc, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";

const $ = (id) => document.getElementById(id);
function showAuthForm(mode) {
  const login = mode === "login";
  $("loginForm").style.display = login ? "block" : "none";
  $("signupForm").style.display = login ? "none" : "block";
  $("showLogin").classList.toggle("selected", login);
  $("showSignup").classList.toggle("selected", !login);
  $("authHeading").textContent = login ? "वापसी पर स्वागत है" : "अपना अकाउंट बनाएँ";
  $("authMessage").textContent = "";
}
$("showLogin").addEventListener("click", () => showAuthForm("login"));
$("showSignup").addEventListener("click", () => showAuthForm("signup"));
function authError(error) {
  const messages = {
    "auth/invalid-credential":"ईमेल या पासवर्ड सही नहीं है।",
    "auth/email-already-in-use":"यह ईमेल पहले से रजिस्टर्ड है।",
    "auth/weak-password":"पासवर्ड कम से कम 6 अक्षरों का रखें।",
    "auth/invalid-email":"ईमेल पता सही नहीं है।",
    "auth/network-request-failed":"नेटवर्क कनेक्शन जाँचें।"
  };
  $("authMessage").textContent = messages[error.code] || "काम पूरा नहीं हुआ। Firebase सेटअप और इनपुट जाँचें।";
}
$("signupForm").addEventListener("submit", async (event) => {
  event.preventDefault();
  const button = event.currentTarget.querySelector("button[type=submit]");
  button.disabled = true;
  try {
    const name = $("signupName").value.trim();
    const email = $("signupEmail").value.trim();
    const password = $("signupPassword").value;
    const credential = await createUserWithEmailAndPassword(auth, email, password);
    await updateProfile(credential.user, {displayName:name});
    await setDoc(doc(db,"users",credential.user.uid), {
      uid:credential.user.uid, displayName:name, email,
      createdAt:serverTimestamp(), updatedAt:serverTimestamp()
    });
    event.currentTarget.reset();
  } catch (error) { authError(error); }
  finally { button.disabled = false; }
});
$("loginForm").addEventListener("submit", async (event) => {
  event.preventDefault();
  const button = event.currentTarget.querySelector("button[type=submit]");
  button.disabled = true;
  try {
    await signInWithEmailAndPassword(auth, $("loginEmail").value.trim(), $("loginPassword").value);
    event.currentTarget.reset();
  } catch (error) { authError(error); }
  finally { button.disabled = false; }
});
$("logoutButton").addEventListener("click", async () => {
  try { await signOut(auth); } catch (error) { $("authMessage").textContent = "Logout नहीं हो पाया।"; }
});
onAuthStateChanged(auth, async (user) => {
  if (!user) {
    $("authStage").style.display = "grid";
    $("appContent").style.display = "none";
    return;
  }
  $("authStage").style.display = "none";
  $("appContent").style.display = "block";
  $("welcomeUser").textContent = "स्वागत है, " + (user.displayName || user.email) + "!";
  try {
    const profileRef = doc(db,"users",user.uid);
    const snapshot = await getDoc(profileRef);
    if (!snapshot.exists()) {
      await setDoc(profileRef,{uid:user.uid,displayName:user.displayName||"",email:user.email||"",createdAt:serverTimestamp(),updatedAt:serverTimestamp()});
    }
  } catch (error) {
    console.error("Profile sync error:",error);
  }
});

const musicBox = document.getElementById('musicBox');
const songPlayer = document.getElementById('songPlayer');
songPlayer.addEventListener('play', () => musicBox.classList.add('playing'));
songPlayer.addEventListener('pause', () => musicBox.classList.remove('playing'));
songPlayer.addEventListener('ended', () => musicBox.classList.remove('playing'));

function openGame(name) {
  document.getElementById('hub').style.display = 'none';
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  if (name === 'snake') { document.getElementById('snakeScreen').classList.add('active'); startSnake(); }
  if (name === 'ttt') { document.getElementById('tttScreen').classList.add('active'); startTTT(); }
  if (name === 'memory') { document.getElementById('memoryScreen').classList.add('active'); startMemory(); }
  if (name === 'quiz') { document.getElementById('quizScreen').classList.add('active'); startQuiz(); }
}
function closeGame() {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  document.getElementById('hub').style.display = 'block';
  if (snakeTimer) clearInterval(snakeTimer);
}

const canvas = document.getElementById('snakeCanvas');
const ctx = canvas.getContext('2d');
const S = 15;
let snake, snakeFood, snakeDx, snakeDy, snakeTimer, snakeScore;
function startSnake() {
  if (snakeTimer) clearInterval(snakeTimer);
  snake = [{x:10,y:10},{x:9,y:10},{x:8,y:10}];
  snakeDx = 1; snakeDy = 0; snakeScore = 0;
  placeSnakeFood();
  document.getElementById('snakeStatus').textContent = 'स्कोर: 0';
  snakeTimer = setInterval(snakeStep, 130);
  drawSnake();
}
function placeSnakeFood() {
  do { snakeFood = {x:Math.floor(Math.random()*20), y:Math.floor(Math.random()*20)}; }
  while (snake.some(p => p.x===snakeFood.x && p.y===snakeFood.y));
}
function snakeDir(dx, dy) {
  if (snakeDx === -dx && snakeDy === -dy) return;
  snakeDx = dx; snakeDy = dy;
}
function snakeStep() {
  const head = {x:snake[0].x+snakeDx, y:snake[0].y+snakeDy};
  if (head.x<0 || head.x>=20 || head.y<0 || head.y>=20 || snake.some(p => p.x===head.x && p.y===head.y)) {
    clearInterval(snakeTimer);
    document.getElementById('snakeStatus').textContent = 'गेम ख़त्म! स्कोर: ' + snakeScore;
    return;
  }
  snake.unshift(head);
  if (head.x===snakeFood.x && head.y===snakeFood.y) {
    snakeScore++;
    document.getElementById('snakeStatus').textContent = 'स्कोर: ' + snakeScore;
    placeSnakeFood();
  } else snake.pop();
  drawSnake();
}
function drawSnake() {
  ctx.fillStyle='#0d1026'; ctx.fillRect(0,0,300,300);
  ctx.fillStyle='#38bdf8'; ctx.beginPath();
  ctx.arc(snakeFood.x*S+S/2, snakeFood.y*S+S/2, S/2-2, 0, Math.PI*2); ctx.fill();
  snake.forEach((p,i) => { ctx.fillStyle=i===0?'#8b5cf6':'#a78bfa'; ctx.fillRect(p.x*S+1,p.y*S+1,S-2,S-2); });
}
document.addEventListener('keydown', e => {
  if (!document.getElementById('snakeScreen').classList.contains('active')) return;
  const keys = {ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]};
  if (keys[e.key]) { e.preventDefault(); snakeDir(...keys[e.key]); }
});

let tttBoard, tttPlayer, tttOver;
function startTTT() {
  tttBoard=Array(9).fill(''); tttPlayer='X'; tttOver=false;
  document.getElementById('tttStatus').textContent='X की बारी'; renderTTT();
}
function renderTTT() {
  const b=document.getElementById('tttBoard'); b.innerHTML='';
  tttBoard.forEach((v,i) => {
    const btn=document.createElement('button'); btn.textContent=v;
    btn.setAttribute('aria-label', 'खाना '+(i+1)+' '+(v||'खाली'));
    btn.onclick=()=>tttMove(i); b.appendChild(btn);
  });
}
function tttMove(i) {
  if (tttOver || tttBoard[i]) return;
  tttBoard[i]=tttPlayer;
  if (tttWin(tttPlayer)) { document.getElementById('tttStatus').textContent=tttPlayer+' जीत गया! 🎉'; tttOver=true; }
  else if (tttBoard.every(c=>c)) { document.getElementById('tttStatus').textContent='बराबर!'; tttOver=true; }
  else { tttPlayer=tttPlayer==='X'?'O':'X'; document.getElementById('tttStatus').textContent=tttPlayer+' की बारी'; }
  renderTTT();
}
function tttWin(p) {
  const w=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
  return w.some(l=>l.every(i=>tttBoard[i]===p));
}

const memoryEmojis=['🍎','🍌','🍇','🍒','🍉','🍓','🥝','🍍'];
let memoryCards, memoryFlipped, memoryMatched, memoryLock;
function startMemory() {
  memoryCards=[...memoryEmojis,...memoryEmojis].sort(()=>Math.random()-.5).map((emoji,id)=>({emoji,id,matched:false}));
  memoryFlipped=[]; memoryMatched=0; memoryLock=false;
  document.getElementById('memoryStatus').textContent='जोड़े मिलाओ'; renderMemory();
}
function renderMemory() {
  const g=document.getElementById('memoryGrid'); g.innerHTML='';
  memoryCards.forEach((card,i)=>{
    const btn=document.createElement('button');
    btn.textContent=(memoryFlipped.includes(i)||card.matched)?card.emoji:'?';
    btn.disabled=card.matched;
    btn.style.background=card.matched?'#1f9d55':(memoryFlipped.includes(i)?'#7954e8':'#ffffff15');
    btn.onclick=()=>memoryClick(i); g.appendChild(btn);
  });
}
function memoryClick(i) {
  if (memoryLock || memoryFlipped.includes(i) || memoryCards[i].matched) return;
  memoryFlipped.push(i); renderMemory();
  if (memoryFlipped.length===2) {
    memoryLock=true;
    const [a,b]=memoryFlipped;
    if (memoryCards[a].emoji===memoryCards[b].emoji) {
      memoryCards[a].matched=memoryCards[b].matched=true; memoryMatched++;
      memoryFlipped=[]; memoryLock=false;
      if (memoryMatched===8) document.getElementById('memoryStatus').textContent='सभी जोड़े मिल गए! 🎉';
      renderMemory();
    } else {
      setTimeout(()=>{memoryFlipped=[];memoryLock=false;renderMemory();},700);
    }
  }
}

const quizData = [
  {q:'भारत की राजधानी क्या है?', opts:['मुंबई','दिल्ली','कोलकाता','चेन्नई'], ans:1},
  {q:'सबसे बड़ा ग्रह कौन सा है?', opts:['मंगल','पृथ्वी','बृहस्पति','शुक्र'], ans:2},
  {q:'HTML का फुल फॉर्म क्या है?', opts:['HyperText Markup Language','HighText Machine Language','HyperTool Markup Language','Home Tool Markup Language'], ans:0},
  {q:'ताजमहल किस शहर में है?', opts:['दिल्ली','आगरा','जयपुर','लखनऊ'], ans:1},
  {q:'1 किलो में कितने ग्राम होते हैं?', opts:['100','500','1000','2000'], ans:2},
  {q:'भारत का राष्ट्रीय पक्षी कौन है?', opts:['तोता','मोर','कबूतर','बाज'], ans:1},
  {q:'सूर्य से सबसे नज़दीक ग्रह कौन सा है?', opts:['पृथ्वी','शुक्र','बुध','मंगल'], ans:2},
  {q:'भारत का राष्ट्रीय खेल किसे माना जाता है?', opts:['क्रिकेट','हॉकी','कबड्डी','फुटबॉल'], ans:1},
  {q:'पानी का रासायनिक सूत्र क्या है?', opts:['H2O','CO2','O2','NaCl'], ans:0},
  {q:'भारत के पहले प्रधानमंत्री कौन थे?', opts:['सरदार पटेल','जवाहरलाल नेहरू','राजेंद्र प्रसाद','लाल बहादुर शास्त्री'], ans:1},
  {q:'भारत का राष्ट्रीय फल कौन सा है?', opts:['सेब','आम','केला','संतरा'], ans:1},
  {q:'भारत का राष्ट्रीय पशु कौन सा है?', opts:['शेर','बाघ','हाथी','तेंदुआ'], ans:1},
  {q:'भारत का राष्ट्रीय फूल कौन सा है?', opts:['गुलाब','कमल','सूरजमुखी','गेंदा'], ans:1},
  {q:'भारत का राष्ट्रीय गान किसने लिखा था?', opts:['बंकिम चंद्र','रवींद्रनाथ टैगोर','महात्मा गांधी','सरोजिनी नायडू'], ans:1},
  {q:'भारत की सबसे लंबी नदी कौन सी है?', opts:['यमुना','गंगा','गोदावरी','नर्मदा'], ans:1},
  {q:'भारत का सबसे ऊँचा पर्वत कौन सा है?', opts:['कंचनजंगा','माउंट एवरेस्ट','अन्नपूर्णा','नंदा देवी'], ans:1},
  {q:'सबसे छोटा ग्रह कौन सा है?', opts:['बुध','मंगल','शुक्र','पृथ्वी'], ans:0},
  {q:'चंद्रमा पर पहला कदम किसने रखा था?', opts:['यूरी गागरिन','नील आर्मस्ट्रांग','बज़ एल्ड्रिन','माइकल कॉलिन्स'], ans:1},
  {q:'मानव शरीर की सबसे बड़ी हड्डी कौन सी है?', opts:['फीमर','टिबिया','ह्यूमरस','रेडियस'], ans:0},
  {q:'मानव शरीर का सबसे बड़ा अंग कौन सा है?', opts:['यकृत','त्वचा','मस्तिष्क','फेफड़े'], ans:1},
  {q:'विटामिन C की कमी से कौन सा रोग होता है?', opts:['रिकेट्स','स्कर्वी','बेरी-बेरी','रतौंधी'], ans:1},
  {q:'भारतीय संविधान कब लागू हुआ था?', opts:['15 अगस्त 1947','26 जनवरी 1950','26 नवंबर 1949','2 अक्टूबर 1950'], ans:1},
  {q:'भारत का राष्ट्रीय ध्वज किसने डिज़ाइन किया था?', opts:['पिंगली वेंकैया','रवींद्रनाथ टैगोर','महात्मा गांधी','नेहरू'], ans:0},
  {q:'भारत की मुद्रा कौन सी है?', opts:['डॉलर','रुपया','येन','यूरो'], ans:1},
  {q:'कंप्यूटर का मस्तिष्क किसे कहा जाता है?', opts:['RAM','CPU','हार्ड डिस्क','मॉनिटर'], ans:1},
  {q:'इंटरनेट का आविष्कार किसने किया?', opts:['बिल गेट्स','टिम बर्नर्स-ली','स्टीव जॉब्स','मार्क जुकरबर्ग'], ans:1},
  {q:'WWW का फुल फॉर्म क्या है?', opts:['World Wide Web','Web World Wide','World Web Wide','Wide World Web'], ans:0},
  {q:'भारत का सबसे बड़ा राज्य क्षेत्रफल में कौन सा है?', opts:['महाराष्ट्र','राजस्थान','मध्य प्रदेश','उत्तर प्रदेश'], ans:1},
  {q:'भारत का सबसे अधिक जनसंख्या वाला राज्य कौन सा है?', opts:['महाराष्ट्र','उत्तर प्रदेश','बिहार','पश्चिम बंगाल'], ans:1},
  {q:'गोल्फ में गेंद को कहाँ डालना होता है?', opts:['बॉक्स','होल','नेट','बास्केट'], ans:1},
  {q:'ओलंपिक खेल कितने वर्षों में होते हैं?', opts:['2','3','4','5'], ans:2},
  {q:'क्रिकेट में एक ओवर में कितनी गेंदें होती हैं?', opts:['4','5','6','8'], ans:2},
  {q:'भारत ने पहला ओलंपिक स्वर्ण किस खेल में जीता?', opts:['क्रिकेट','हॉकी','कुश्ती','शूटिंग'], ans:1},
  {q:'सबसे तेज़ दौड़ने वाला जानवर कौन सा है?', opts:['शेर','चीता','घोड़ा','हिरण'], ans:1},
  {q:'सबसे बड़ा स्तनधारी जानवर कौन सा है?', opts:['हाथी','नीली व्हेल','गैंडा','जिराफ'], ans:1},
  {q:'सबसे ऊँचा जानवर कौन सा है?', opts:['हाथी','जिराफ','ऊँट','घोड़ा'], ans:1},
  {q:'पृथ्वी का सबसे बड़ा महासागर कौन सा है?', opts:['अटलांटिक','हिंद','प्रशांत','आर्कटिक'], ans:2},
  {q:'पृथ्वी का सबसे बड़ा मरुस्थल कौन सा है?', opts:['थार','सहारा','गोबी','कालाहारी'], ans:1},
  {q:'विश्व का सबसे बड़ा देश क्षेत्रफल में कौन सा है?', opts:['चीन','रूस','कनाडा','अमेरिका'], ans:1},
  {q:'सबसे छोटा देश कौन सा है?', opts:['मोनाको','वेटिकन सिटी','नाउरू','मालदीव'], ans:1},
  {q:'संयुक्त राष्ट्र की स्थापना कब हुई थी?', opts:['1945','1947','1950','1919'], ans:0},
  {q:'विश्व स्वास्थ्य संगठन (WHO) का मुख्यालय कहाँ है?', opts:['न्यूयॉर्क','जिनेवा','पेरिस','लंदन'], ans:1},
  {q:'भारत का राष्ट्रीय गीत "वंदे मातरम्" किसने लिखा था?', opts:['रवींद्रनाथ टैगोर','बंकिम चंद्र चट्टोपाध्याय','सुभाष चंद्र बोस','सरोजिनी नायडू'], ans:1},
  {q:'"जय जवान, जय किसान" का नारा किसने दिया था?', opts:['महात्मा गांधी','लाल बहादुर शास्त्री','जवाहरलाल नेहरू','भगत सिंह'], ans:1},
  {q:'भारत का सबसे छोटा राज्य कौन सा है?', opts:['गोवा','सिक्किम','त्रिपुरा','मणिपुर'], ans:0},
  {q:'भारत में सबसे लंबा राष्ट्रीय राजमार्ग कौन सा है?', opts:['NH 44','NH 27','NH 48','NH 16'], ans:0},
  {q:'भारत का पहला उपग्रह कौन सा था?', opts:['INSAT-1A','आर्यभट्ट','रोहिणी','भास्कर'], ans:1},
  {q:'भारत का पहला मंगल मिशन कौन सा था?', opts:['चंद्रयान-1','मंगलयान','गगनयान','आदित्य-L1'], ans:1},
  {q:'किस ग्रह को "लाल ग्रह" कहा जाता है?', opts:['शुक्र','मंगल','बृहस्पति','बुध'], ans:1},
  {q:'प्रकाश की गति कितनी होती है?', opts:['3,00,000 किमी/सेकंड','1,50,000 किमी/सेकंड','1,000 किमी/सेकंड','3,000 किमी/सेकंड'], ans:0}
];
];
let quizIndex,quizScore,quizAnswered;
function startQuiz(){quizIndex=0;quizScore=0;quizAnswered=false;renderQuiz();}
function renderQuiz(){
  if(quizIndex>=quizData.length){
    document.getElementById('quizStatus').textContent='स्कोर: '+quizScore+'/'+quizData.length;
    document.getElementById('quizQuestion').textContent='क्विज़ ख़त्म! 🎉';
    document.getElementById('quizOptions').innerHTML=''; return;
  }
  quizAnswered=false;
  const d=quizData[quizIndex];
  document.getElementById('quizStatus').textContent='सवाल '+(quizIndex+1)+'/'+quizData.length;
  document.getElementById('quizQuestion').textContent=d.q;
  const opts=document.getElementById('quizOptions'); opts.innerHTML='';
  d.opts.forEach((o,i)=>{
    const btn=document.createElement('button'); btn.textContent=o;
    btn.onclick=()=>{
      if(quizAnswered)return; quizAnswered=true;
      if(i===d.ans){quizScore++;btn.classList.add('right');}
      else {btn.classList.add('wrong');opts.children[d.ans].classList.add('right');}
      Array.from(opts.children).forEach(b=>b.disabled=true);
      setTimeout(()=>{quizIndex++;renderQuiz();},700);
    };
    opts.appendChild(btn);
  });
}

window.openGame=openGame; window.closeGame=closeGame;
window.startSnake=startSnake; window.snakeDir=snakeDir;
window.startTTT=startTTT; window.startMemory=startMemory; window.startQuiz=startQuiz;
