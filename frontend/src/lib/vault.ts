import { validateHoldings, type Holding } from './risk';

// Passphrase-based ENCRYPTED PORTABLE BACKUP. Does not encrypt browser localStorage and is NOT cloud sync.
// All crypto operations run in the user's browser using Web Crypto; the passphrase is never transmitted.
const ITERATIONS=310_000;
const enc=new TextEncoder();
const dec=new TextDecoder();
const b64=(a:Uint8Array)=>btoa(Array.from(a,b=>String.fromCharCode(b)).join(''));
const fromB64=(s:string)=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));

export type EncryptedBackup={format:'veilshield-vault';version:1;alg:'AES-256-GCM';kdf:'PBKDF2-SHA256';iterations:number;salt:string;iv:string;ciphertext:string;createdAt:string};
export type BackupData={holdings:Holding[];example:boolean};
async function getKey(passphrase:string,salt:Uint8Array,iterations:number,usages:KeyUsage[]){
 const key=await crypto.subtle.importKey('raw',enc.encode(passphrase),'PBKDF2',false,['deriveKey']);
 return crypto.subtle.deriveKey({name:'PBKDF2',salt:salt as BufferSource,iterations,hash:'SHA-256'},key,{name:'AES-GCM',length:256},false,usages);
}
export async function encryptBackup(data:BackupData,passphrase:string):Promise<EncryptedBackup>{
 if(passphrase.length<12)throw new Error('Use a backup passphrase of at least 12 characters.');
 const salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12));
 const key=await getKey(passphrase,salt,ITERATIONS,['encrypt']);
 const payload=enc.encode(JSON.stringify({holdings:validateHoldings(data.holdings),example:Boolean(data.example)}));
 const ciphertext=await crypto.subtle.encrypt({name:'AES-GCM',iv:iv as BufferSource},key,payload);
 return {format:'veilshield-vault',version:1,alg:'AES-256-GCM',kdf:'PBKDF2-SHA256',iterations:ITERATIONS,salt:b64(salt),iv:b64(iv),ciphertext:b64(new Uint8Array(ciphertext)),createdAt:new Date().toISOString()};
}
export async function decryptBackup(source:string,passphrase:string):Promise<BackupData>{
 if(source.length>4_000_000)throw new Error('Encrypted backup is too large.');
 let value:unknown;try{value=JSON.parse(source);}catch{throw new Error('This file is not valid JSON.');}
 if(!value||typeof value!=='object')throw new Error('Invalid backup format.');
 const v=value as Partial<EncryptedBackup>;
 if(v.format!=='veilshield-vault'||v.version!==1||v.alg!=='AES-256-GCM'||v.kdf!=='PBKDF2-SHA256'||v.iterations!==ITERATIONS||typeof v.salt!=='string'||typeof v.iv!=='string'||typeof v.ciphertext!=='string')throw new Error('Unsupported or invalid VeilShield backup.');
 try{
  const salt=fromB64(v.salt),iv=fromB64(v.iv),bytes=fromB64(v.ciphertext);
  if(salt.length!==16||iv.length!==12||!bytes.length)throw new Error('Invalid encrypted data.');
  const key=await getKey(passphrase,salt,ITERATIONS,['decrypt']);
  const clear=await crypto.subtle.decrypt({name:'AES-GCM',iv:iv as BufferSource},key,bytes as BufferSource);
  const parsed=JSON.parse(dec.decode(clear)) as {holdings:unknown;example:unknown};
  return {holdings:validateHoldings(parsed.holdings),example:Boolean(parsed.example)};
 }catch(e){if(e instanceof Error&&e.message.startsWith('Invalid'))throw e;throw new Error('Could not decrypt. Check the passphrase and backup file.');}
}
