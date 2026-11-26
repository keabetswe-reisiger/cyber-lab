/* cy-labs.js: the eight practice labs (one per module). Every answer is a fixed fact or computed from the data shown, so the page can check it. */
(function(){
 const esc=CY.esc;
 const C=(id,q,choices,answer,why,hint)=>({id,q,type:'choice',choices,answer,why,hint});
 const N=(id,q,answer,why,hint,unit,tol)=>({id,q,type:'num',answer,why,hint,unit,tol});
 const L=window.CYLABS={};
 const fmt=n=>n>=1e6?n.toExponential(2).replace('e+',' x 10^'):String(n);
 /* ---------- 1. CIA sorter ---------- */
 const G=['Confidentiality','Integrity','Availability'];
 L.cia={title:'CIA sorter',module:1,intro:'Each task describes an incident. Pick the security goal that is mainly harmed.',scenario:()=>'<div class="cof"><b>Reminder.</b> Confidentiality: only the right people see it. Integrity: it is correct and unaltered. Availability: it works when needed.</div>',
  tasks:[
  C('t1','A laptop with an unencrypted customer list is stolen from a car.',G,'Confidentiality','Unauthorised people could read the list.','Was anything changed or made unavailable, or just exposed?'),
  C('t2','A shop website is offline for three hours after a flood of fake traffic.',G,'Availability','Nobody could use the site when needed.'),
  C('t3','An employee quietly raises the amount on a supplier invoice before it is paid.',G,'Integrity','The record was changed without permission, so it can no longer be trusted.'),
  C('t4','Payroll is emailed to the wrong person by mistake.',G,'Confidentiality','Information reached someone who should not see it.'),
  C('t5','Ransomware locks the booking system on a Friday.',G,'Availability','The files exist but cannot be used. If data is also copied out, confidentiality is harmed too.'),
  C('t6','A software bug saves R50 as R5 on receipts.',G,'Integrity','The stored values are wrong, which is an integrity failure even without an attacker.'),
  C('t7','A power cut stops the card machines at the morning rush.',G,'Availability','The service could not be used when needed.'),
  C('t8','A former employee can still read the pricing spreadsheet.',G,'Confidentiality','Someone who no longer has a right to see it still can.')]};
 /* ---------- 2. Password lab ---------- */
 const COMMON=['password','123456','123456789','qwerty','password1','iloveyou','admin','welcome','letmein','abc123','11111111','sunshine','monkey','football','summer2026'];
 const analyse=p=>{let size=0;if(/[a-z]/.test(p))size+=26;if(/[A-Z]/.test(p))size+=26;if(/[0-9]/.test(p))size+=10;if(/[^A-Za-z0-9]/.test(p))size+=33;const bits=p.length&&size?p.length*Math.log2(size):0;return{size,bits,combos:size?Math.pow(size,p.length):0,common:COMMON.includes(p.toLowerCase())}};
 L.pass={title:'Password lab',module:2,intro:'Type a password into the checker to see how many combinations it could be, then answer the tasks. Nothing you type leaves this page.',
  scenario:()=>'<label for="pw">Try a password (it is not saved or sent anywhere)</label><br><input id="pw" type="text" autocomplete="off" spellcheck="false" style="width:min(100%,320px)"><div id="pwout" class="mute" style="margin-top:8px">Type to see the estimate.</div><p class="mute">The estimate assumes the characters were chosen at random. Real people choose predictably, so treat the number as the best case. At 10 billion guesses per second (a fast offline attack on a weak hash) the time is shown too.</p>',
  after:()=>{const i=CY.$('pw');if(!i)return;const show=()=>{const p=i.value;const a=analyse(p);const secs=a.combos/2/1e10;const t=secs<1?'under a second':secs<60?Math.round(secs)+' seconds':secs<3600?Math.round(secs/60)+' minutes':secs<86400?Math.round(secs/3600)+' hours':secs<3.15e7?Math.round(secs/86400)+' days':secs<3.15e9?Math.round(secs/3.15e7)+' years':'more than 100 years';
   CY.$('pwout').innerHTML=!p?'Type to see the estimate.':`Length <b>${p.length}</b> · symbol pool <b>${a.size}</b> · about <b>${a.bits.toFixed(1)} bits</b> · ${a.combos>1e15?a.combos.toExponential(2):Math.round(a.combos).toLocaleString('en-ZA')} combinations · average time to find: <b>${t}</b>${a.common?'<br><b style="color:#b42318">This is on the common-password list. It would be found almost at once.</b>':''}`};i.addEventListener('input',show);show()},
  tasks:[
  N('t1','How many different 5-digit PINs (00000 to 99999) are there?',100000,'10^5 = 100,000.','10 choices for each of 5 positions.'),
  N('t2','How many combinations do 6 random lowercase letters give?',Math.pow(26,6),'26^6 = 308,915,776.','Multiply 26 six times.',null,1),
  N('t3','About how many bits is 8 random lowercase letters? Round to the nearest whole number (bits = length x log2 of the pool size).',38,'8 x log2(26) = 8 x 4.70 = 37.6, which rounds to 38.','log2(26) is about 4.7.',null,0.5),
  N('t4','There are 10^9 combinations and an attacker tries 10^8 guesses per second. How many seconds to try them all?',10,'10^9 / 10^8 = 10 seconds.','Divide the combinations by the rate.'),
  C('t5','Which has more combinations: 8 random characters from all 94 printable characters, or 12 random lowercase letters?',['12 random lowercase letters','8 random characters from 94','They are equal','Cannot be compared'],'12 random lowercase letters','26^12 is about 9.5 x 10^16 while 94^8 is about 6.1 x 10^15. Length beat the bigger symbol set.','Compare 12 x log2(26) with 8 x log2(94).'),
  N('t6','A passphrase of 4 random words from a 2,048-word list. About how many bits is that? (bits = words x log2(2048))',44,'log2(2048) = 11, so 4 x 11 = 44 bits.','2048 is 2 to the power of 11.'),
  N('t7','You add 2 more random characters to a password that uses 62 possible symbols per character. The combinations are multiplied by how many?',3844,'62 x 62 = 3,844.','Each extra character multiplies by 62.',null,1),
  C('t8','You learn your password appears in a public breach. What is the best action?',['Change it everywhere you used it and turn on MFA','Add a 1 at the end and keep using it','Do nothing, it is old','Tell no one and wait'],'Change it everywhere you used it and turn on MFA','Leaked passwords are tried on other sites. Change them, use unique passwords and add MFA.')]};
 /* ---------- 3. Phishing spotter ---------- */
 const mail=(from,subj,body,link)=>`<div class="det" style="border:1px solid var(--line);border-radius:10px;padding:10px;margin:8px 0;background:var(--r-soft,#f6f7f9)"><div><b>From:</b> ${esc(from)}</div><div><b>Subject:</b> ${esc(subj)}</div><div style="margin:6px 0">${esc(body)}</div>${link?'<div class="mute"><b>Link goes to:</b> <code>'+esc(link)+'</code></div>':''}</div>`;
 const PH=['Phishing','Legitimate'];
 L.phish={title:'Phishing spotter',module:3,intro:'Read each message and decide: phishing or legitimate? The explanation lists the red flags (or the reasons it is fine).',scenario:()=>'<div class="cof"><b>Reminder.</b> Check: urgency, fear, reward, authority, the real sender and link address, unexpected attachments, and requests for passwords, PINs or money.</div>',
  tasks:[
  C('t1',mail('billing@netflix-account-verify.example','Payment failed. Act now','Your account will be suspended in 24 hours. Update your card details.','http://netflix-account-verify.example/login'),PH,'Phishing','Red flags: urgency and fear, a sender domain that is not the real service, and a link to a card-details page on that fake domain.'),
  C('t2',mail('statements@yourbank.example (a bank you really use)','Your November statement is ready','Open your banking app to view it. We will never ask for your PIN or password by email.',''),PH,'Legitimate','No urgency, no link or attachment, it points you to your own app, and it does not ask for secrets. Still, you would open the app yourself, not use any link.'),
  C('t3',mail('SARS (SMS from an unknown number)','Refund of R4,520','You are due a refund. Claim at sars-refund-claim.example within 12 hours.','http://sars-refund-claim.example'),PH,'Phishing','A reward plus a deadline, a link that is not the real tax authority\'s domain, and a request through a text message. Go to the official site yourself.'),
  C('t4',mail('lerato@yourcompany.example (a colleague you know)','Minutes you asked for','Hi, here are the minutes from Tuesday\'s meeting, which you asked me to send. PDF attached.',''),PH,'Legitimate','You were expecting it, it is from a known colleague at the real domain, it fits the context and there is no pressure. If unsure, confirm with her by chat.'),
  C('t5',mail('ceo.mark@gmail-business.example','Quick favour, keep it quiet','I am in a meeting. Buy five R1,000 gift cards today and send me the codes. I will pay you back.',''),PH,'Phishing','Impersonated authority, secrecy, urgency and an unusual payment method (gift cards). Verify through a channel you already trust.'),
  C('t6',mail('IT Helpdesk <it-support@c0mpany-help.example>','Password expires in 2 hours','Click here to keep your access.','https://c0mpany-help.example/reset'),PH,'Phishing','The domain uses a zero for the letter o, there is urgency, the greeting is generic and the link is a login page on the lookalike domain.'),
  C('t7',mail('SA Express Courier <no-reply@fast-parcel-track.example>','Parcel not delivered. Pay R25 fee','Pay the small redelivery fee or the parcel will be returned.','http://fast-parcel-track.example/pay'),PH,'Phishing','A small fee request is a way to capture card details. You were not expecting a parcel, and the sender domain is unrelated to any real courier.'),
  C('t8',mail('no-reply@yourcompany.example','Password reset requested','You asked to reset your password a minute ago. Use the link below within 30 minutes. If it was not you, ignore this email.','https://yourcompany.example/reset?token=...'),PH,'Legitimate','You just requested it, it comes from the real domain and the link goes to the real domain. If you had not asked for it, you would ignore it.','Did you ask for it?')]};
 /* ---------- 4. Backup planner ---------- */
 const YN=['Yes','No'];
 L.backup={title:'Backup planner',module:4,intro:'Judge each backup setup against the 3-2-1 rule (3 copies, 2 storage types, 1 offsite or offline) and against ransomware and fire.',scenario:()=>'<div class="cof"><b>Reminder.</b> Original data counts as copy 1. Two copies on the same type of storage count as one type. Offsite means in a different place. Offline means not connected.</div>',
  tasks:[
  C('t1','A laptop plus one external drive that lives in the same bag. Does this meet 3-2-1?',YN,'No','Only 2 copies and both are in the same place, with nothing offsite or offline.'),
  C('t2','A laptop, an external drive at home, and a cloud backup with version history. Does this meet 3-2-1?',YN,'Yes','3 copies, two storage types (drive and cloud) and the cloud copy is offsite.'),
  N('t3','You keep the original data and make two backups. How many copies do you have?',3,'Original + 2 backups = 3 copies.'),
  C('t4','Only a synced cloud folder holds your files. Ransomware locks the laptop and the locked files sync up. What fixes the weakness?',['Add a backup with version history or an offline copy','Buy a faster laptop','Use a longer Wi-Fi password','Turn off the cloud'],'Add a backup with version history or an offline copy','Sync mirrors changes, including encrypted files. A versioned or offline backup lets you go back.'),
  C('t5','A fire destroys the shop. The only backup drive was in the shop. Which part of 3-2-1 was missing?',['An offsite copy','A second laptop','A faster drive','A longer password'],'An offsite copy','One copy must be somewhere else, so a single disaster cannot destroy everything.'),
  C('t6','You have never restored a file from your backup. Best next step?',['Do a test restore','Make the backup bigger','Delete the oldest backup','Nothing, it is probably fine'],'Do a test restore','An untested backup may not work.'),
  C('t7','Which is safer against ransomware?',['One backup kept disconnected when not in use','A backup drive always plugged in','A backup stored in the same folder','A backup shared with everyone'],'One backup kept disconnected when not in use','Malware can only lock what it can reach.'),
  C('t8','Two backups use two identical drives in the same cabinet. What is missing?',['A different storage type and an offsite copy','More cables','A bigger cabinet','A label'],'A different storage type and an offsite copy','Both copies share one failure and one location.')]};
 /* ---------- 5. Address inspector ---------- */
 const U=[
  ['https://secure.mybank.com.account-check.example/login','account-check.example',['mybank.com','account-check.example','secure.mybank.com','login'],'Read from the end of the host name (before the first single slash) towards the front: the registered domain is account-check.example. "mybank.com" is just a subdomain label the attacker chose.'],
  ['https://www.mybank.co.za/login','mybank.co.za',['mybank.co.za','co.za','login','www'],'The host is www.mybank.co.za and the registered domain is mybank.co.za (co.za is the South African commercial suffix).'],
  ['https://mybank.co.za@evil-site.example/','evil-site.example',['mybank.co.za','evil-site.example','co.za','example'],'Everything before the @ is a user name, not the site. The real host is after the @: evil-site.example.'],
  ['https://paypa1.com/signin','paypa1.com',['paypal.com','paypa1.com','signin','com'],'The name uses the digit 1 instead of the letter l. It is a different domain from paypal.com.'],
  ['http://login.microsoftonline.com.verify-user.example/','verify-user.example',['microsoftonline.com','verify-user.example','login','example'],'The real domain is the last parts before the first single slash: verify-user.example. The familiar name is just labels in front of it.'],
  ['https://accounts.google.com/signin','google.com',['google.com','accounts.google.com','signin','accounts'],'The registered domain is google.com. "accounts" is a subdomain the owner controls.'],
  ['https://sars.gov.za.refund-claim.example/','refund-claim.example',['sars.gov.za','refund-claim.example','gov.za','example'],'The real government address would end in gov.za before the first slash. This one ends in refund-claim.example.'],
  ['https://shop.example/redirect?to=https://mybank.co.za','shop.example',['mybank.co.za','shop.example','redirect','to'],'You would first reach shop.example, which then sends you on. The part after "?to=" is only data. Open redirects can make a bad link look good, so be careful.']];
 L.url={title:'Address inspector',module:5,intro:'For each web address, find the domain the page is really served from. Read the host name (the part before the first single slash) from right to left.',scenario:()=>'<div class="cof"><b>Rule of thumb.</b> The real site is the registered domain at the <i>end</i> of the host name: the last two labels (or the last three for names such as co.za). Anything before the @ symbol is a user name, and anything after a ? is data.</div>',
  tasks:U.map((u,i)=>C('t'+(i+1),'Which domain does <code>'+esc(u[0])+'</code> really belong to?',u[2],u[1],u[3],'Find the host, then read it from right to left.'))};
 /* ---------- 6. Permissions audit ---------- */
 const PERMS=['Take orders','Edit prices','Approve refunds','View payroll','Pay suppliers','Manage users'];
 const STAFF=[['Anna (manager)',[1,1,1,1,0,1]],['Thabo (cashier)',[1,1,1,0,0,0]],['Lerato (cashier)',[1,0,0,0,0,0]],['Sipho (left in March, account active)',[1,0,0,1,0,0]],['Naledi (accountant)',[0,0,0,1,1,0]],['Pieter (supplier representative)',[0,0,0,0,1,0]]];
 const cnt=(j)=>STAFF.filter(s=>s[1][j]).length;
 L.perm={title:'Permissions audit',module:6,intro:'A small shop has this access table. Audit it using least privilege and separation of duties.',
  scenario:()=>'<div class="tw"><table><thead><tr><th>Person</th>'+PERMS.map(p=>'<th>'+esc(p)+'</th>').join('')+'</tr></thead><tbody>'+STAFF.map(s=>'<tr><td>'+esc(s[0])+'</td>'+s[1].map(v=>'<td>'+(v?'<b>Yes</b>':'<span class="mute">no</span>')+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>',
  tasks:[
  C('t1','Which cashier has more access than a cashier needs?',['Thabo','Lerato','Naledi','Anna'],'Thabo','A cashier needs to take orders. Thabo can also edit prices and approve refunds.'),
  C('t2','Which account should be disabled at once?',['Sipho','Anna','Lerato','Naledi'],'Sipho','He left in March but can still take orders and view payroll. Leavers lose access straight away.'),
  N('t3','How many people can edit prices?',cnt(1),'Anna and Thabo: 2 people.'),
  N('t4','How many people can view payroll?',cnt(3),'Anna, Sipho and Naledi: 3 people, one of whom has left.'),
  C('t5','Who should not be able to pay suppliers at all?',['Pieter','Naledi','Anna','Thabo'],'Pieter','He is an outside supplier representative, so he could redirect payments to himself. Only the accountant role needs this.'),
  N('t6','Count every "Yes" in the whole table.',STAFF.reduce((a,s)=>a+s[1].reduce((x,y)=>x+y,0),0),'Anna 5 + Thabo 3 + Lerato 1 + Sipho 2 + Naledi 2 + Pieter 1 = 14.'),
  C('t7','Which fix best applies least privilege to Thabo?',['Remove price editing and refund approval; keep order taking','Give Lerato the same access','Make Thabo the manager','Share his login with Lerato'],'Remove price editing and refund approval; keep order taking','Match access to the job. Refunds and price changes belong to the manager.'),
  C('t8','Which principle says one person should not both create and approve a risky action such as a payment?',['Separation of duties','Encryption','Availability','Salting'],'Separation of duties','Two people make misuse harder.')]};
 /* ---------- 7. Log detective ---------- */
 const LOG=[];
 (function(){const normal=[['08:02','anna','10.0.0.5'],['08:15','thabo','10.0.0.8'],['08:21','lerato','10.0.0.9'],['09:40','naledi','10.0.0.12'],['12:05','thabo','10.0.0.8'],['16:50','anna','10.0.0.5']];
  LOG.push(['2026-11-24 08:02','anna','10.0.0.5','SUCCESS','sign-in']);
  LOG.push(['2026-11-24 08:14','thabo','10.0.0.8','FAIL','wrong password']);
  LOG.push(['2026-11-24 08:15','thabo','10.0.0.8','SUCCESS','sign-in']);
  LOG.push(['2026-11-24 08:21','lerato','10.0.0.9','SUCCESS','sign-in']);
  LOG.push(['2026-11-24 09:40','naledi','10.0.0.12','SUCCESS','sign-in']);
  LOG.push(['2026-11-24 12:05','thabo','10.0.0.8','SUCCESS','sign-in']);
  LOG.push(['2026-11-24 16:50','anna','10.0.0.5','SUCCESS','sign-out']);
  for(let i=0;i<14;i++){const sec=i*8;LOG.push(['2026-11-25 02:'+String(11+Math.floor(sec/60)).padStart(2,'0')+':'+String(sec%60).padStart(2,'0'),'admin','41.9.9.9','FAIL','wrong password'])}
  LOG.push(['2026-11-25 02:13:05','admin','41.9.9.9','SUCCESS','sign-in']);
  LOG.push(['2026-11-25 02:14:20','admin','41.9.9.9','ROLE_CHANGE','guest granted manager rights']);
  LOG.push(['2026-11-25 02:16:42','admin','41.9.9.9','EXPORT','customers.csv (3,412 rows)']);
  LOG.push(['2026-11-25 08:03','anna','10.0.0.5','SUCCESS','sign-in']);
  LOG.push(['2026-11-25 08:20','lerato','10.0.0.9','FAIL','wrong password']);
  LOG.push(['2026-11-25 08:21','lerato','10.0.0.9','SUCCESS','sign-in']);
 })();
 const failed=LOG.filter(r=>r[3]==='FAIL').length,failAtk=LOG.filter(r=>r[3]==='FAIL'&&r[2]==='41.9.9.9').length;
 L.log={title:'Log detective',module:7,intro:'This is the sign-in and activity log of a small shop system for two days. Something happened overnight. Read the log and answer.',
  scenario:()=>'<div class="tw" role="region" tabindex="0" aria-label="Log"><table><thead><tr><th>Time</th><th>User</th><th>From address</th><th>Result</th><th>Detail</th></tr></thead><tbody>'+LOG.map(r=>'<tr><td>'+esc(r[0])+'</td><td>'+esc(r[1])+'</td><td>'+esc(r[2])+'</td><td>'+(r[3]==='FAIL'?'<b style="color:#b42318">':'<b>')+esc(r[3])+'</b></td><td>'+esc(r[4])+'</td></tr>').join('')+'</tbody></table></div>',
  tasks:[
  N('t1','How many failed sign-ins came from the address 41.9.9.9?',failAtk,'Count the FAIL lines from 41.9.9.9: '+failAtk+'.','Filter by address first.'),
  C('t2','Which account was being attacked?',['admin','anna','thabo','lerato'],'admin','All the repeated failures were against the admin account.'),
  C('t3','At what time did the attacker first sign in successfully?',['02:13:05','02:11:00','08:03','02:16:42'],'02:13:05','The first SUCCESS from 41.9.9.9 came right after the failures.'),
  C('t4','Which account was given extra rights by the attacker?',['guest','anna','naledi','thabo'],'guest','The ROLE_CHANGE line shows the guest account was granted manager rights, a way to keep access.'),
  C('t5','Which data was exported?',['customers.csv','payroll.xlsx','prices.csv','backup.zip'],'customers.csv','The EXPORT line names customers.csv with 3,412 rows. That is personal information, so POPIA section 22 notification must be considered.'),
  N('t6','How many FAIL lines are in the whole log?',failed,'Count all FAIL lines: '+failed+' (the attacker\'s plus two ordinary typos by staff).'),
  C('t7','This pattern is best called',['A brute-force attack that worked','A normal day','A backup run','A software update'],'A brute-force attack that worked','Many fast failures, then a success from the same address.'),
  C('t8','What is the best first step now?',['Disable the admin account and the guest rights, keep the logs','Delete the log to hide it','Wait to see what happens','Ask the attacker to stop'],'Disable the admin account and the guest rights, keep the logs','Contain the damage and preserve the evidence. Then investigate and consider notification.')]};
 /* ---------- 8. Flaw finder ---------- */
 const F=['Injection','Cross-site scripting','Broken access control','Information leak','Weak password storage','No flaw'];
 const code=s=>'<pre style="white-space:pre-wrap;background:#f1f3f6;border-radius:8px;padding:8px;margin:6px 0;font-size:13px">'+esc(s)+'</pre>';
 L.flaw={title:'Flaw finder',module:8,intro:'Short snippets and descriptions of how an app behaves. Name the main weakness, or say there is none. This is defensive practice: you are learning to recognise and fix flaws.',scenario:()=>'<div class="cof"><b>Reminder.</b> Injection: input becomes part of a command. XSS: input is shown to others as script. Broken access control: the server does not check who may see or do something. Information leak: errors or pages reveal too much.</div>',
  tasks:[
  C('t1','A login page builds its query like this: '+code('query = "SELECT * FROM users WHERE name=\'" + typed_name + "\'"'),F,'Injection','The typed text is glued into the command, so it can change the command. Use a parameterised query.'),
  C('t2','The page <code>/orders/1043</code> shows the order to any signed-in user, without checking whose order it is.',F,'Broken access control','The server must check that the order belongs to the signed-in user on every request.'),
  C('t3','A comments page does this: '+code('page.innerHTML = comment_from_user'),F,'Cross-site scripting','Untrusted text is inserted as HTML, so script in it will run in other visitors\' browsers. Encode output or use text-only insertion.'),
  C('t4','The login code runs: '+code('db.run("SELECT * FROM users WHERE name = ?", [typed_name])'),F,'No flaw','The input is passed as a parameter, so it can only be data, not part of the command.'),
  C('t5','When something goes wrong the page prints the full database error, the table names and the server file path.',F,'Information leak','Detailed errors help attackers. Show a simple message and log the details privately.'),
  C('t6','User passwords are saved in the database exactly as typed.',F,'Weak password storage','A breach would expose every password. Store a salted hash made with a slow password hashing function.'),
  C('t7','The "Admin" menu is hidden from normal users with a style rule, but anyone signed in can open <code>/admin</code> and use it.',F,'Broken access control','Hiding a button is not protection. The server must refuse the request unless the user is an admin.'),
  C('t8','A comments page does this: '+code('page.textContent = escape_html(comment_from_user)'),F,'No flaw','The text is treated as text and escaped, so it cannot run as script.')]};
 Object.keys(L).forEach(k=>L[k].tasks.forEach(t=>{if(t.type==='choice'&&!t.choices.includes(t.answer))throw new Error(k+' '+t.id+' answer not in choices')}));
})();
