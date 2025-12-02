// ====== security.js ======

/** Sanitize user input */
export function sanitize(str) {
  if(!str) return '';
  const temp = document.createElement('div');
  temp.textContent = str;
  return temp.innerHTML;
}

/** Validate file size and type */
export function validateFile(file, maxSizeMB, allowedTypes) {
  if(!file) return { valid: false, error: 'No file provided' };
  if(file.size > maxSizeMB*1024*1024) return { valid: false, error: 'File too large' };
  if(allowedTypes && !allowedTypes.includes(file.type)) return { valid: false, error: 'Invalid file type' };
  return { valid: true, error: null };
}

/** Simple client-side rate limiter */
export function rateLimit(key, intervalMs) {
  const now = Date.now();
  const last = parseInt(localStorage.getItem('rate_' + key) || '0');
  if(now - last < intervalMs) return false;
  localStorage.setItem('rate_' + key, now.toString());
  return true;
}


// ====== main.js ======

import { sanitize, validateFile, rateLimit } from './security.js';

/** PROFILE FUNCTIONS **/
export function saveProfile(){
  const name = sanitize(document.querySelector('#name').value);
  const village = sanitize(document.querySelector('#village').value);
  const bio = sanitize(document.querySelector('#bio').value);

  let photoURL = localStorage.getItem('profilePhoto') || '';
  const fileInput = document.querySelector('#profilePhoto');
  if(fileInput && fileInput.files[0]){
    const check = validateFile(fileInput.files[0],5,['image/png','image/jpeg']);
    if(!check.valid){ alert(check.error); return; }
    const reader = new FileReader();
    reader.onload = ()=>{ photoURL=reader.result; saveToLocal(name,village,bio,photoURL); };
    reader.readAsDataURL(fileInput.files[0]);
  } else saveToLocal(name,village,bio,photoURL);
}

function saveToLocal(name,village,bio,photoURL){
  const profile={id:1,name,village,bio,photoURL};
  localStorage.setItem('profile',JSON.stringify(profile));
  loadProfileUI();
}

export function loadProfileUI(){
  const profile=JSON.parse(localStorage.getItem('profile')||'{}');
  if(!profile) return;
  document.querySelector('#name').value=profile.name||'';
  document.querySelector('#village').value=profile.village||'';
  document.querySelector('#bio').value=profile.bio||'';
  if(profile.photoURL) document.querySelector('#profileImg').src=profile.photoURL;
}

/** REELS FUNCTIONS **/
export function uploadReel(file, caption){
  caption = sanitize(caption);
  const check = validateFile(file,5,['image/png','image/jpeg','video/mp4']);
  if(!check.valid){ alert(check.error); return; }
  const reader = new FileReader();
  reader.onload = ()=>{
    const reels=JSON.parse(localStorage.getItem('reels')||'[]');
    reels.unshift({id:Date.now(),media:reader.result,caption,timestamp:new Date().toISOString()});
    localStorage.setItem('reels',JSON.stringify(reels));
    renderReels();
  };
  reader.readAsDataURL(file);
}

export function renderReels(){
  const container=document.getElementById('reelsContainer');
  if(!container) return;
  const reels=JSON.parse(localStorage.getItem('reels')||'[]');
  container.innerHTML='';
  reels.forEach(r=>{
    const div=document.createElement('div');
    div.className='card';
    div.innerHTML=`<p>${r.caption}</p><img src='${r.media}' style='width:100%;'/>`; 
    container.appendChild(div);
  });
}

/** COMMUNITY FUNCTIONS **/
export function saveCommunityPost(title,body,file){
  title = sanitize(title);
  body = sanitize(body);
  let imgURL='';
  if(file){
    const check=validateFile(file,5,['image/png','image/jpeg']);
    if(!check.valid){ alert(check.error); return; }
    const reader = new FileReader();
    reader.onload=()=>{ imgURL=reader.result; savePostLocal(title,body,imgURL); };
    reader.readAsDataURL(file);
  } else savePostLocal(title,body,'');
}

function savePostLocal(title,body,imgURL){
  const posts=JSON.parse(localStorage.getItem('communityPosts')||'[]');
  posts.unshift({id:Date.now(),title,body,img:imgURL,likes:0,comments:[]});
  localStorage.setItem('communityPosts',JSON.stringify(posts));
  loadCommunityFeed();
}

export function loadCommunityFeed(){
  const container=document.getElementById('communityFeed');
  if(!container) return;
  const posts=JSON.parse(localStorage.getItem('communityPosts')||'[]');
  container.innerHTML='';
  posts.forEach(p=>{
    const div=document.createElement('div');
    div.className='card';
    div.innerHTML=`<h3>${p.title}</h3><p>${p.body}</p>${p.img?`<img src='${p.img}' style='width:100%;'/>`:''}`;
    container.appendChild(div);
  });
}

/** CHAT FUNCTIONS **/
export function handleChatQuery(text){
  text = sanitize(text);
  if(!rateLimit('chat',3000)){ alert('Please wait before sending again'); return; }
  appendUserMessage(text);
  appendTypingIndicator();

  const lastWeather = JSON.parse(localStorage.getItem('lastWeather')||'{}');
  let reply='I am here to help.';
  if(/crop/i.test(text)) reply='Check suitable crops for your region.';
  if(/rain/i.test(text) && lastWeather.rain) reply='It looks rainy today, irrigate accordingly.';

  setTimeout(()=>{ removeTypingIndicator(); appendAIMessage(reply); },1000);
  // Replace this block with server call (Cloud Function/OpenAI) if needed
}

function appendUserMessage(msg){
  const container=document.getElementById('chatContainer');
  if(!container) return;
  const div=document.createElement('div');
  div.style.textAlign='right';
  div.textContent=msg;
  container.appendChild(div);
  container.scrollTop=container.scrollHeight;
}

function appendAIMessage(msg){
  const container=document.getElementById('chatContainer');
  if(!container) return;
  const div=document.createElement('div');
  div.style.textAlign='left';
  div.textContent=msg;
  container.appendChild(div);
  container.scrollTop=container.scrollHeight;
}

function appendTypingIndicator(){
  const container=document.getElementById('chatContainer');
  if(!container) return;
  const div=document.createElement('div');
  div.id='typingIndicator';
  div.textContent='AI is typing...';
  container.appendChild(div);
  container.scrollTop=container.scrollHeight;
}

function removeTypingIndicator(){
  const elem=document.getElementById('typingIndicator');
  if(elem) elem.remove();
}