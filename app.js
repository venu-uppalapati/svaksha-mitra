const form=document.querySelector("#chat-form");
const input=document.querySelector("#message-input");
const messages=document.querySelector("#messages");
const language=document.querySelector("#language");
const sendButton=document.querySelector("#send-button");
const statusLine=document.querySelector("#status");
let recognition=null;

function addMessage(text,kind){
  const row=document.createElement("div");
  row.className="message-row "+(kind==="user"?"user-row":"bot-row");
  const avatar=document.createElement("div");
  avatar.className="avatar";
  avatar.textContent=kind==="user"?"🧒":"🤖";
  const bubble=document.createElement("div");
  bubble.className="bubble "+(kind==="user"?"user-bubble":"bot-bubble");
  bubble.textContent=text;
  row.append(avatar,bubble);
  messages.appendChild(row);
  messages.scrollTop=messages.scrollHeight;
  return bubble;
}

form.addEventListener("submit",async event=>{
  event.preventDefault();
  const text=input.value.trim();
  if(!text)return;
  addMessage(text,"user");
  input.value="";
  sendButton.disabled=true;
  sendButton.textContent="…";
  const pending=addMessage(language.value==="te"?"సమాధానం సిద్ధం చేస్తున్నాను…":"Thinking…","bot");
  try{
    const response=await fetch("/api/chat",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({message:text,language:language.value})});
    const data=await response.json();
    if(!response.ok)throw new Error(data.error||"Could not get a reply.");
    pending.textContent=data.reply;
  }catch(error){pending.textContent=error.message||"Sorry, something went wrong. Please try again.";}
  finally{sendButton.disabled=false;sendButton.textContent="➤";}
});

document.querySelectorAll(".suggestion").forEach(button=>button.addEventListener("click",()=>{
  input.value=button.textContent.replace(/\s[🌞📚✨]$/u,"");
  input.focus();
}));

document.querySelector("#keyboard-button").addEventListener("click",()=>input.focus());
document.querySelectorAll(".nav-item").forEach(button=>button.addEventListener("click",()=>{
  document.querySelectorAll(".nav-item").forEach(item=>item.classList.toggle("active",item===button));
  const page=button.dataset.page;
  if(page==="chat"){input.focus();return;}
  const prompts={learn:"Teach me something interesting and easy to understand.",stories:"Tell me a short, fun story.",games:"Give me a fun learning riddle or word game.",settings:"You can choose English or Telugu above, and switch the theme using the sun and moon button."};
  if(page==="settings"){addMessage(prompts[page],"bot");return;}
  input.value=prompts[page];form.requestSubmit();
}));

document.querySelector("#theme-toggle").addEventListener("click",()=>document.body.classList.toggle("dark"));

document.querySelector("#mic-button").addEventListener("click",()=>{
  const Recognition=window.SpeechRecognition||window.webkitSpeechRecognition;
  if(!Recognition){statusLine.textContent="Voice input isn’t available in this browser. Please type your message.";return;}
  if(recognition){recognition.stop();recognition=null;}
  recognition=new Recognition();
  recognition.lang=language.value==="te"?"te-IN":"en-IN";
  recognition.interimResults=false;
  recognition.onstart=()=>statusLine.textContent=language.value==="te"?"వింటున్నాను…":"Listening…";
  recognition.onresult=event=>{input.value=event.results[0][0].transcript;statusLine.textContent="Voice captured — tap send when ready.";};
  recognition.onerror=()=>statusLine.textContent="I couldn’t hear that clearly. Please try again or type.";
  recognition.onend=()=>{recognition=null;};
  recognition.start();
});

document.querySelector("#stop-button").addEventListener("click",()=>{
  if(recognition){recognition.stop();recognition=null;}
  if("speechSynthesis" in window)window.speechSynthesis.cancel();
  statusLine.textContent="Stopped.";
});

messages.addEventListener("click",event=>{
  const bubble=event.target.closest(".bot-bubble");
  if(!bubble||!window.speechSynthesis)return;
  window.speechSynthesis.cancel();
  const utterance=new SpeechSynthesisUtterance(bubble.textContent);
  utterance.lang=language.value==="te"?"te-IN":"en-IN";
  window.speechSynthesis.speak(utterance);
});
