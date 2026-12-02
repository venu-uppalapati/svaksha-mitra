const form=document.querySelector("#chat-form");
const input=document.querySelector("#message-input");
const messages=document.querySelector("#messages");
const language=document.querySelector("#language");
const sendButton=document.querySelector("#send-button");

function addMessage(text,kind){
  const el=document.createElement("div");
  el.className="message "+kind;
  el.textContent=text;
  messages.appendChild(el);
  messages.scrollTop=messages.scrollHeight;
  return el;
}

form.addEventListener("submit",async event=>{
  event.preventDefault();
  const text=input.value.trim();
  if(!text)return;
  addMessage(text,"user");
  input.value="";
  sendButton.disabled=true;
  sendButton.textContent="…";
  const pending=addMessage(language.value==="te"?"సమాధానం సిద్ధం చేస్తున్నాను…":"Thinking…","bot-reply");
  try{
    const response=await fetch("/api/chat",{
      method:"POST",
      headers:{"Content-Type":"application/json"},
      body:JSON.stringify({message:text,language:language.value})
    });
    const data=await response.json();
    if(!response.ok)throw new Error(data.error||"Could not get a reply.");
    pending.textContent=data.reply;
  }catch(error){
    pending.textContent=error.message||"Sorry, something went wrong. Please try again.";
  }finally{
    sendButton.disabled=false;
    sendButton.textContent="Send";
  }
});

const mic=document.querySelector("#mic-button");
mic.addEventListener("click",()=>{
  const Recognition=window.SpeechRecognition||window.webkitSpeechRecognition;
  if(!Recognition){
    addMessage("Voice input isn't supported in this browser. You can type your message instead.","bot-reply");
    return;
  }
  const recognition=new Recognition();
  recognition.lang=language.value==="te"?"te-IN":"en-IN";
  recognition.onresult=event=>{input.value=event.results[0][0].transcript;};
  recognition.onerror=()=>addMessage("I couldn't hear that clearly. Please try typing or speak again.","bot-reply");
  recognition.start();
});
