import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import { getAuth, signInWithEmailAndPassword, onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import { getFirestore, collection, addDoc, getDocs, deleteDoc, doc, query, orderBy, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";
import { firebaseConfig } from "./firebase-config.js";

const app=initializeApp(firebaseConfig), auth=getAuth(app), db=getFirestore(app);
const $=id=>document.getElementById(id);
const materialsEl=$("materials"), modal=$("loginModal"), panel=$("adminPanel");
let allMaterials=[], currentUser=null;
$("year").textContent=new Date().getFullYear();
$("loginOpen").onclick=()=>modal.classList.remove("hidden");
$("loginClose").onclick=()=>modal.classList.add("hidden");
modal.addEventListener("click",e=>{if(e.target===modal)modal.classList.add("hidden")});
const escapeHTML=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function render(list,target=materialsEl,admin=false){
 if(!list.length){target.innerHTML=`<div class="empty">${admin?"No materials have been uploaded yet.":"No materials found. Try a different search or filter."}</div>`;return}
 target.innerHTML=list.map(m=>`<article class="material-card"><div class="material-icon">📘</div><div class="meta">${escapeHTML(m.level)} ${m.className?"• "+escapeHTML(m.className):""} • ${escapeHTML(m.subject)} • ${escapeHTML(m.type)}</div><h3>${escapeHTML(m.title)}</h3><p>${escapeHTML(m.description||"Learning resource available to view or download.")}</p><a href="${escapeHTML(m.url)}" target="_blank" rel="noopener">Open resource ↗</a>${admin?`<button class="delete-btn" data-delete="${escapeHTML(m.id)}">Delete resource</button>`:""}</article>`).join("");
 if(admin)target.querySelectorAll("[data-delete]").forEach(b=>b.onclick=()=>removeMaterial(b.dataset.delete));
}
function filterMaterials(){const s=$("searchInput").value.toLowerCase(),l=$("levelFilter").value,t=$("typeFilter").value;const result=allMaterials.filter(m=>(!l||m.level===l)&&(!t||m.type===t)&&[m.title,m.subject,m.description,m.className].join(" ").toLowerCase().includes(s));render(result);$("materialCount").textContent=`${result.length} resource${result.length===1?"":"s"}`;}
async function loadMaterials(){try{const snap=await getDocs(query(collection(db,"materials"),orderBy("createdAt","desc")));allMaterials=snap.docs.map(d=>({id:d.id,...d.data()}));filterMaterials();if(currentUser)render(allMaterials,$("adminMaterials"),true);}catch(e){materialsEl.innerHTML='<div class="empty">The library is not connected yet. Please check the Firebase setup guide.</div>';$("materialCount").textContent="Library unavailable";console.error(e)}}
["searchInput","levelFilter","typeFilter"].forEach(id=>$(id).addEventListener(id==="searchInput"?"input":"change",filterMaterials));
$("loginForm").onsubmit=async e=>{e.preventDefault();$("loginMessage").textContent="Signing in…";try{await signInWithEmailAndPassword(auth,$("email").value,$("password").value);modal.classList.add("hidden");$("loginMessage").textContent="";}catch(err){$("loginMessage").textContent=err.message.replace("Firebase:","");}};
onAuthStateChanged(auth,user=>{currentUser=user;if(user){panel.classList.remove("hidden");$("adminEmail").textContent=user.email||"Administrator";$("loginOpen").textContent="Admin dashboard";$("loginOpen").onclick=()=>panel.scrollIntoView({behavior:"smooth"});render(allMaterials,$("adminMaterials"),true);}else{panel.classList.add("hidden");$("loginOpen").textContent="Admin sign in";$("loginOpen").onclick=()=>modal.classList.remove("hidden");}});
$("logoutBtn").onclick=()=>signOut(auth);
$("uploadForm").onsubmit=async e=>{e.preventDefault();const file=$("resourceFile").files[0],msg=$("uploadMessage");if(!currentUser){msg.textContent="Please sign in first.";return}if(!file)return;if(file.size>10*1024*1024){msg.textContent="Please choose a file smaller than 10 MB.";return}
msg.textContent="Uploading file…";
try{
 const token=await currentUser.getIdToken();
 const signRes=await fetch("/.netlify/functions/cloudinary-sign",{method:"POST",headers:{"Authorization":`Bearer ${token}`,"Content-Type":"application/json"},body:JSON.stringify({folder:"birungi-learning-hub"})});
 const signed=await signRes.json();if(!signRes.ok)throw new Error(signed.error||"Could not authorise upload.");
 const data=new FormData();data.append("file",file);data.append("api_key",signed.apiKey);data.append("timestamp",signed.timestamp);data.append("folder",signed.folder);data.append("signature",signed.signature);
 const cloudRes=await fetch(`https://api.cloudinary.com/v1_1/${signed.cloudName}/auto/upload`,{method:"POST",body:data});const cloud=await cloudRes.json();if(!cloudRes.ok)throw new Error(cloud.error?.message||"Cloud upload failed.");
 await addDoc(collection(db,"materials"),{title:$("resourceTitle").value.trim(),level:$("resourceLevel").value,className:$("resourceClass").value.trim(),subject:$("resourceSubject").value.trim(),type:$("resourceType").value,description:$("resourceDescription").value.trim(),url:cloud.secure_url,fileName:file.name,createdAt:serverTimestamp(),uploadedBy:currentUser.uid});
 msg.textContent="Upload successful. Your resource is now in the library.";e.target.reset();await loadMaterials();
 }catch(err){console.error(err);msg.textContent=err.message||"Upload failed. Check your settings and try again.";}
};
async function removeMaterial(id){if(!confirm("Delete this resource record from the library? The Cloudinary file itself will remain stored."))return;try{await deleteDoc(doc(db,"materials",id));await loadMaterials()}catch(e){alert("Could not delete: "+e.message)}}
loadMaterials();
