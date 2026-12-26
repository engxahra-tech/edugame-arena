import{initializeApp}from"https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import*as A from"https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import*as D from"https://www.gstatic.com/firebasejs/10.12.2/firebase-database.js";
// ضع هنا إعدادات مشروعك من Firebase (Project settings > Your apps > Web)
const cfg={apiKey:"AIzaSyDT9EKwwZUlhXtNNrREPYc93tJ5w0ZgnSo",authDomain:"edugamesarena.firebaseapp.com",databaseURL:"https://edugamesarena-default-rtdb.firebaseio.com",projectId:"edugamesarena",appId:"1:599823575782:web:180e1b3a6559c30459a927"};
export const configured=!cfg.apiKey.startsWith("YOUR");
const app=configured?initializeApp(cfg):initializeApp({projectId:"x"});
export const auth=A.getAuth(app),db=configured?D.getDatabase(app):null;
export{A,D};
export const R=p=>D.ref(db,p);
export const ICONS=[..."🦊🐼🐯🦁🐸🐵🐰🐨🐮🐷🐙🦄🐢🦉🐧🐬🦋🐞🦖🐳🦒🐘🦓🐝🐹🐻🐶🐱🦀🐠🦈🦜🐊🦔🦦🦥🦩🦚🦘🐺🐴🦙🦭🐌🦇🐲🦕"];
