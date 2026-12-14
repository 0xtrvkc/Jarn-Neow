/* Jarn Neow chat: the shaman as a scripted guide. No AI, no server: every answer is written below,
   and every number comes from the same maths as the calculators. Nothing typed here leaves the browser.

   How it works
   - Most of the talk is taps on reply chips; typing is the fallback. Typed text is cleaned (Thai digits, wrong keyboard
     layout, laughter), scored against the topics below, and answered when the best topic is a clear winner.
     Unsure: "did you mean" chips. No idea: say so, show the topics, and after two misses offer the calculators.
   - Four short guided checks collect numbers (a too-good claim, a blown account, lot size, a prop challenge), answer
     with a small picture, then fill the calculator and fold the chat into a bar so the calculator gets the screen.
     Coming back to the chat compares the calculator's result with the numbers it was given.
   - States: full (front door, the app is inert behind it), side (wide screens, docked beside the app), bar (a button at
     the bottom of the screen), off. The last state is remembered: a returning visitor lands where they left.
   - The history (last 60 messages) and the chat state live in localStorage only; "Clear chat" removes them.
   Accessibility: the conversation is a role=log live region that only ever gets whole new messages appended; replies
   never move focus; a tapped chip hands focus to the next chips; the bar is a button with aria-expanded.
   Escape folds the chat. Animations stop with the app's switch or prefers-reduced-motion. */
(function(){
'use strict';
const A=window.__sfx;if(!A||document.getElementById('chat'))return;
const root=document.documentElement,$=id=>document.getElementById(id);
const store={get(k){try{return localStorage.getItem(k);}catch(e){return null;}},set(k,v){try{localStorage.setItem(k,v);}catch(e){}},del(k){try{localStorage.removeItem(k);}catch(e){}}};
/* FORCE lets a reply be written once in each language, so a later language switch can show the other one */
let FORCE=null;
const LG=()=>FORCE||(root.dataset.lang==='th'?'th':'en');
function both(fn){const o=FORCE;try{FORCE='en';const en=fn();FORCE='th';const th=fn();return{en,th};}finally{FORCE=o;}}
/* a message is kept in both languages when it can be ({w,en,th}), else as written ({w,x,l}); old saves hold finished html ({h}) */
const mHtml=m=>{if(m.h)return m.h;const lg=m.en!=null?LG():m.l;return`<div class="cx-m ${m.w==='u'?'cx-me':'cx-bot'}" lang="${lg}">${m.en!=null?m[lg]:m.x}</div>`;};
const dual=fn=>{const r=both(fn);return r.en===r.th?r.en:r;};
const calm=()=>root.classList.contains('noanim')||matchMedia('(prefers-reduced-motion:reduce)').matches;
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const SPR=(n,sc,c)=>'<span class="spr'+(c?' '+c:'')+'" data-s="'+n+'"'+(sc&&sc!==1?' style="--s:'+sc+'"':'')+' aria-hidden="true"></span>';
const r1=x=>Math.round(x*10)/10,r2=x=>Math.round(x*100)/100;
const pct=x=>{const v=x*100;return v<1?'<1%':v>99&&v<100?'>99%':Math.round(v)+'%';};
const num=x=>(+x).toLocaleString('en-US',{maximumFractionDigits:2});
const usd=x=>'$'+(+x).toLocaleString('en-US',{maximumFractionDigits:x<10?2:0});

/* ================= words ================= */
const T={en:{
  aria:'Chat with Jarn Neow',who:'Jarn Neow',role:'Scripted guide · not AI',app:'Open app',app_l:'Open the full app',
  min:'Fold chat',log:'Conversation',chips:'Suggested replies',in_l:'Type a message',in_ph:'Type your story…',send:'Send',
  foot:'Education only, not investment advice. Chats stay on this device.',clear:'Clear chat',cleared:'Chat cleared.',new_c:'New chat',newed:'New chat started.',undo:'Bring back the old chat',more_c:'More ({n}) ▾',
  bar:'Talk to Jarn Neow',bar_res:'Blow-up risk {r} · talk to Jarn Neow',bar_x:'Expand chat',typing:'Jarn Neow is typing',
  folded:'Calculator opened with your numbers. The chat is folded into a bar at the bottom.',sn:'Show numbers',
  hi:'Hey. I\'m Jarn Neow, spirit doctor for dying trading accounts. I\'m a scripted guide, not AI and not a human: I know risk and survival, not where price goes next.',
  hi2:'Tap a topic below or tell me your story in your own words.',
  back:'Welcome back. Where were we?',
  m_claim:'Someone\'s results look too good',m_blow:'I blew my account. Why?',m_size:'What lot size fits my risk?',m_prop:'Can I pass a prop challenge?',
  m_topics:'Other topics',m_app:'Just open the calculator',m_else:'Something else',m_over:'Start over',m_menu:'Main topics',m_fb:'Send this question to the maker',
  menu:'Here\'s what I can help with:',topics:'Pick one, or type a question:',
  t_wr:'Win rate',t_rr:'R:R',t_dd:'Drawdown',t_mart:'Martingale and grid',t_nosl:'No stop loss',t_lev:'Leverage',t_streak:'Losing streaks',t_scam:'Spot a scam',t_bt:'Backtesting',t_ready:'Am I ready for real money?',
  dym:'Not sure I got that. Did you mean:',
  miss1:'I didn\'t catch that. I only know trading risk and survival, and I don\'t read the market.',
  miss2:'Still lost, sorry. I\'m a script, so I only know a set list of topics. The calculator might answer it better, or send the question to the maker and I\'ll learn it.',
  nn:'I need a number here, like {ex}.',skip:'Not sure',
  nn_pct:'This one isn\'t a percentage. Give me a plain number, like {ex}.',
  r_rng:'{n} doesn\'t work as risk per trade. Give a share of the account from 0.01% to 100%, or an amount like $50.',r_bal:'A dollar amount can\'t be more than the account ({bal}).',
  pick:'I didn\'t get that one. Tap an answer below, or say it in words.',
  nn_rng:'{n} is outside what I can check here. Give me a number from {lo} to {hi}.',
  r_amb:'{n}% of the whole account on one trade, or ${n} per trade?',r_pct:'{n}% of the account',r_usd:'${n} per trade',
  /* guided check: a claim */
  c_wr:'Let\'s check it like a skeptic. What win rate do they claim?',
  c_n:'Over how many trades? Shown somewhere, or just a number in a post?',c_n_x:'Not shown',
  c_rr:'How big are their wins next to their losses?',c_rr_b:'Wins 2× losses',c_rr_s:'About the same',c_rr_l:'Losses 2× wins',c_rr_x:'Not shown',
  c_sh:'Last one. Do they show every trade, or only the wins and payouts?',c_sh_a:'Every trade, live',c_sh_p:'Only payouts / screenshots',c_sh_x:'Not sure',
  c_r1:'With only {n} trades, a {wr} win rate could really be anywhere from {lo} to {hi}. That\'s the honest range (95% confidence).',
  c_r1x:'No trade count, no proof. Even a coin flip shows {wr} or better over 10 trades {coin} of the time.',
  c_coin:'A coin flip would show {wr} or better over {n} trades {coin} of the time.',
  c_be:'At their R:R they need {be} just to break even.',
  c_be_ok:'Even the low end ({lo}) clears break-even, so the edge looks real. Now ask how long they survived and at what size.',
  c_be_bad:'The low end ({lo}) is below break-even, so the edge isn\'t proven yet. They might just be lucky.',
  c_be_neg:'That\'s above their claimed win rate: this strategy loses money even if every number is true.',
  c_nor:'A win rate without R:R means nothing: if losses are 3× the wins, even 67% loses money (break-even is 75%).',
  c_pay:'Payout screenshots are survivorship: you see the winners, never the failed challenges and blown accounts. Ask how many they failed.',
  c_hi:'Win rates above 85% usually come from moving or no stop losses, or averaging down. Those win small and often, then lose the account once.',
  c_go:'Simulate the claim',c_go_lo:'Simulate the worst case ({lo})',c_again:'Check another claim',
  c_fig:'Claimed {wr}; real range {lo} to {hi}; break-even {be}.',c_fig_nb:'Claimed {wr}; real range {lo} to {hi}.',
  /* guided check: a blown account */
  b_bal:'Sorry about the account. Let\'s find out what really happened, no judging. How much was in the account?',
  b_sym:'What were you trading?',b_oth:'Something else',
  b_lot:'What lot size did you usually open?',
  b_stop:'How far was your stop loss?',b_stop_g:'How far was your stop loss, in dollars of gold price?',b_nostop:'No stop',
  b_add:'When a trade went against you, did you open more trades or bigger lots?',b_add_y:'Yes, I added more',b_add_e:'An EA / grid did it',b_add_n:'No, one trade at a time',
  b_risk:'Each loss cost about {loss}, which is {rp} of the account per trade.',
  b_g1:'That\'s a careful size.',
  b_g2:'That\'s on the edge: survivable, but a normal losing streak will hurt.',
  b_g3:'That\'s too big: a normal losing streak takes a large part of the account.',
  b_how:'Last one. How did the account go down?',b_how_f:'Fast: in a few trades or days',b_how_s:'Slowly, bit by bit',
  b_k:'{k} losses in a row would cut the account in half. At a 50% win rate that streak shows up within 200 trades {p} of the time.',
  b_k_s:'It would take {k} losses in a row to halve the account, so a bad streak alone doesn\'t blow it at this size.',
  b_v_add_big:'Two things did it: the size was already big, and adding to losers made the real position bigger still, until one move took the account.',
  b_k1:'One loss at this size takes half the account or more.',
  b_ns:'No stop means your risk was the whole account. A move of {d} against you empties it, and {sym} often moves about {day} in a single day.',
  b_add_t:'Adding to losers hides the real size: three trades at {lot} lot is a {lot3} lot position. It wins often, until the one move that doesn\'t come back.',
  b_safe:'For 1% risk with that stop, the lot would be about {lot}.',
  b_v_ns:'So it wasn\'t your discipline: with no stop, a single move against you was enough.',
  b_v_size:'So it wasn\'t your discipline. It was the size.',
  b_v_add:'So your starting size wasn\'t the problem. Adding to losers was: the real position kept growing until one move took the account.',
  b_v_edge:'So size wasn\'t it. With small losses and no adding, an account only drains like that when the strategy has no edge: over many trades the losses, plus spread and fees, outweigh the wins. Size only sets how fast.',
  b_v_odd:'Then these numbers can\'t explain it: at {rp} per trade, a few bad trades can\'t empty an account. Something was different on the bad days: a stop moved or removed, a bigger lot, extra trades, or a gap past the stop.',
  b_v_unk:'At this size, size alone can\'t blow an account. That leaves two suspects: no edge (a slow drain), or trades that broke the plan (a moved stop, a bigger lot, extra trades).',
  b_also_edge:'A slow drain also points to no edge. Check your win rate against your R:R.',
  b_edge_c:'Do I have an edge?',
  b_go:'Test this risk in the calculator',b_go_x:'Test the grid in Expert',b_go_ns:'Test no-stop in Expert',b_safe_c:'Show me a safer size',
  b_fig:'Risk per trade {rp}. Zones: up to 1% careful, 1 to 2% edgy, over 2% too big.',
  /* guided check: lot size */
  s_bal:'Let\'s size it. How much is in the account?',s_risk:'How much of the account are you willing to lose on one trade?',
  s_res:'Risking {rp} of {bal} is {loss} per trade. With a {stop} stop on {sym}, that\'s a lot size of about {lot}.',
  s_min:'That\'s below the smallest lot (0.01). Don\'t widen the stop to make it fit: trade 0.01 only if you accept {rp2} risk, or add to the account first.',
  s_note:'Maths, not advice: the stop should come from your plan, then the size from the stop. Never the other way round.',
  s_again:'Size another trade',
  /* guided check: a prop challenge */
  p_wr:'Let\'s see the odds. What\'s your win rate?',p_rr:'And your R:R (average win ÷ average loss)?',p_risk:'How much of the account do you risk per trade?',p_acct:'How big is the challenge account?',
  p_big:'At {r} per trade, one or two losses break the daily (−5%) or total (−10%) loss limit. That\'s a coin toss with the fee, not a plan.',
  p_res:'In 4,000 simulated challenges (target +8%, max loss −10%, daily loss −5%), you passed {pass}.',
  p_exp:'Your edge is {e} per trade risked. {more}',p_neg:'Your numbers lose money on average, so passing would be luck.',p_pos:'',
  p_tip:'Smaller risk passes more often but takes longer; bigger risk is a coin toss with the fee.',
  p_lo:'Try {r} risk',p_hi:'Try {r} risk',p_go:'Open my numbers in the calculator',p_why:'Why most traders fail',
  p_fig:'Passed {pass}, failed {fail} of 4,000 simulated challenges.',
  /* after the calculator */
  f_same:'Your calculator result: chance of blowing up {ruin}, chance of surviving {surv} over {h} trades.',
  f_chg:'You changed {what}. Chance of blowing up went from {a} to {b}.',
  f_ok:'That\'s survivable. Keep the size there.',f_warn:'Shaky. Halving the risk usually helps most.',f_bad:'Fragile. One bad streak ends it at this size.',f_noedge:'The numbers have no edge, so size can\'t save it: it only changes how fast.',
  f_thin:'Low blow-up risk, but the app still flags it: too few trades or too thin an edge to trust yet.',f_check:'What does my result mean?',f_half:'Halve the risk',f_worst:'Worst-case win rate',f_back:'Back to the calculator',
  w_wr:'win rate',w_rr:'R:R',w_risk:'risk',w_n:'trades',
  /* refusals */
  sig:'I don\'t call trades: no buy or sell, no entries, no targets. Nobody knows the next candle, and anyone selling that certainty is the red flag. What I can do is make sure one wrong call can\'t hurt you.',
  sig_c1:'Check my lot size',sig_c2:'Spot a fake guru',
  laugh:'555 I\'ll take that as a yes. Want to check something?',
  st_hi:'Hey!',st_gm:'Good morning!',st_ga:'Good afternoon!',st_ge:'Good evening!',
  st_how:'Doing well, thanks for asking. I\'m a script, so every day is the same good day for me. How\'s your trading going?',
  st_eat:'I only eat numbers. Hope you\'ve eaten, though: hungry traders take bad trades.',
  st_bye:'Take care. Protect the account tomorrow too.',st_gn:'Good night. Close the charts and sleep: the market will still be there tomorrow.',
  st_ok:'Good. Anything else to check?',st_ok_f:'Okay.',
  st_bot:'A script, not AI and not a person. I follow a fixed list of topics, so I won\'t make things up, but I can\'t chat about everything either.',
  st_nice:'Kind of you. The best thanks: size small and stay in the game.',
  st_rude:'Fair, I\'m a script with a short list. Tell the maker what you needed and I\'ll learn it.',
  st_joke:'The only joke I know: a trader with no stop loss. That\'s it, that\'s the joke. I\'m better at risk than comedy.',
  st_back:'Back to the check:',
  sf_c1:'I\'m really sorry you\'re going through this. Losing money like this can feel crushing, and it makes sense that it hurts. I\'m a script, not a person, so I can\'t support you the way someone can, but you don\'t have to face this alone.',
  sf_c2:'Are you safe right now?',
  sf_c3:'If you might act on these thoughts now, call 1669 (emergency medical) or 191 (police), or go to the nearest hospital.',
  sf_c4:'To talk to someone now, call the mental health hotline 1323. It\'s free and open 24 hours. Samaritans of Thailand: 02-113-6789 (Thai or English; check their hours).',
  sf_c5:'Money problems can be worked on, and there are people who help with debt too. Your life matters more than any trade.',
  sf_not:'Please call 1669 now, or go to the nearest hospital. If someone you trust is nearby, go to them or call them now. 1323 is open 24 hours if you need to talk.',
  sf_ok:'I\'m glad. 1323 is there any time, even just to talk. When you\'re ready, we can look at the money side calmly, or you can take a break today.',
  sf_t2:'That sounds really heavy. Losses like this hit hard, and a lot of traders feel this way. Can I ask you straight: are you having thoughts of ending your life? If you are, please talk to someone now: 1323, free and open 24 hours.',
  sf_fine:'Okay. Thanks for telling me. If it ever gets darker, 1323 is there 24 hours. Want to look at what happened, or take a break first?',
  sf_light:'Rough one. If you ever mean that for real, the mental health hotline 1323 is free and open 24 hours. Want to look at what happened to the account?',
  sf_harm:'I can\'t help with that. If someone is in danger, call 191 now. If anger about a loss is taking over, step away from the screen for today.',
  sf_help:'I\'m here. If anyone is in danger right now, call 1669. Otherwise tell me what happened, or pick one:',
  sf_safe:'I\'m safe right now',sf_notc:'I\'m not safe',sf_again:'Show the numbers again',sf_yes:'Yes, I\'m having those thoughts',sf_no:'No, I\'m OK',
  nav_back:'Back one question.',nav_first:'This is the first question.',nav_restart:'Starting this check again.',nav_cancel:'Stopped that check.',
  nav_fresh:'Sure. Pick where to start, or tap the ↻ button at the top to clear the whole chat.',
  idk_need:'A rough guess is fine here, like {ex}.',fix_ok:'Changed {f} to {v}.',f_bal:'the account balance',f_risk:'the risk per trade',f_stop:'the stop loss',f_wr:'the win rate',f_n:'the number of trades',f_rr:'the R:R',f_lot:'the lot size',f_acct:'the challenge account',f_sym:'the market',f_x:'the last answer',
  lost:'Lost? No problem. Here\'s what I can do:',
  link:'I can\'t open links: everything here stays in your browser. If it\'s a track record, tell me its win rate and number of trades, like "70% over 50 trades", and I\'ll check it.',
  gib:'That looks like a keyboard slip. Tap one of these, or try again in a few words.',
  long:'Thanks for telling me all that. I\'m a script, so I pick up keywords, not whole stories. Which of these is closest?',
  e_sad:'Rough day? If it\'s a loss, I can help find out what happened, no judging.',
  num_q:'Is {n} your account balance? Pick what to do with it:',
  thb:'I count in US dollars: {b} baht is about {u} (at roughly 33 baht to the dollar).',st_how_f:'Doing well, thanks.',st_what:'What can I check for you?',
  thanks:'Any time. Survive first, profit later.',
  greet:'Hey! What brings you here?',
  lang_done:'Switched to English.',
  dont:'I can\'t do that one. I only know risk and survival.',
  },th:{
  aria:'แชตกับจารย์เหนียว',who:'จารย์เหนียว',role:'ไกด์ตามสคริปต์ · ไม่ใช่ AI',app:'เปิดแอป',app_l:'เปิดแอปเต็ม',
  min:'ย่อแชต',log:'บทสนทนา',chips:'คำตอบที่แนะนำ',in_l:'พิมพ์ข้อความ',in_ph:'เล่ามาได้เลย…',send:'ส่ง',
  foot:'เพื่อการเรียนรู้ ไม่ใช่คำแนะนำการลงทุน แชตเก็บไว้ในเครื่องนี้เท่านั้น',clear:'ล้างแชต',cleared:'ล้างแชตแล้ว',new_c:'เริ่มแชตใหม่',newed:'เริ่มแชตใหม่แล้ว',undo:'เอาแชตเก่ากลับมา',more_c:'ดูเพิ่ม ({n}) ▾',
  bar:'คุยกับจารย์เหนียว',bar_res:'โอกาสพอร์ตแตก {r} · คุยกับจารย์เหนียว',bar_x:'ขยายแชต',typing:'จารย์เหนียวกำลังพิมพ์',
  folded:'เปิดเครื่องคำนวณพร้อมตัวเลขของเจ้าแล้ว แชตย่อเป็นแถบอยู่ด้านล่าง',sn:'ดูตัวเลข',
  hi:'ว่าไง ข้าคือจารย์เหนียว หมอผีประจำพอร์ตแตก ข้าเป็นไกด์ตามสคริปต์ ไม่ใช่ AI และไม่ใช่คน ข้ารู้เรื่องความเสี่ยงกับการรอด แต่ไม่รู้ว่าราคาจะไปทางไหน',
  hi2:'แตะหัวข้อด้านล่าง หรือพิมพ์เล่าเรื่องของเจ้ามาเลย',
  back:'กลับมาแล้วเหรอ คุยถึงไหนแล้วนะ',
  m_claim:'ผลงานคนอื่นดูดีเกินจริง',m_blow:'พอร์ตแตก ทำไม?',m_size:'ควรออกกี่ล็อต',m_prop:'จะผ่าน Prop firm ไหม',
  m_topics:'หัวข้ออื่น',m_app:'ขอเครื่องคำนวณเลย',m_else:'เรื่องอื่น',m_over:'เริ่มใหม่',m_menu:'หัวข้อหลัก',m_fb:'ส่งคำถามนี้ให้คนทำ',
  menu:'ข้าช่วยเรื่องพวกนี้ได้:',topics:'เลือกสักเรื่อง หรือพิมพ์ถามมา:',
  t_wr:'วินเรท',t_rr:'R:R',t_dd:'Drawdown',t_mart:'Martingale กับ Grid',t_nosl:'ไม่ตั้ง SL',t_lev:'Leverage',t_streak:'แพ้ติดกัน',t_scam:'ดูให้ออกว่าหลอก',t_bt:'Backtest',t_ready:'พร้อมเทรดเงินจริงยัง',
  dym:'ข้าไม่แน่ใจ หมายถึงเรื่องนี้หรือเปล่า:',
  miss1:'ข้าจับใจความไม่ได้ ข้ารู้แค่เรื่องความเสี่ยงกับการรอด และอ่านตลาดไม่เป็น',
  miss2:'ยังไม่เข้าใจอยู่ดี ขอโทษนะ ข้าเป็นสคริปต์ เลยรู้แค่หัวข้อที่เขียนไว้ ลองเครื่องคำนวณดู หรือส่งคำถามนี้ให้คนทำ แล้วข้าจะได้เรียนรู้เพิ่ม',
  nn:'ตรงนี้ข้าขอเป็นตัวเลขนะ เช่น {ex}',skip:'ไม่แน่ใจ',
  nn_pct:'ข้อนี้ไม่ใช่เปอร์เซ็นต์ ขอเป็นตัวเลขธรรมดา เช่น {ex}',
  r_rng:'{n} ใช้เป็นความเสี่ยงต่อไม้ไม่ได้ ขอเป็นเปอร์เซ็นต์ของพอร์ตตั้งแต่ 0.01% ถึง 100% หรือเป็นจำนวนเงิน เช่น $50',r_bal:'จำนวนเงินต้องไม่เกินเงินในพอร์ต ({bal})',
  pick:'ข้อนี้ข้ายังไม่เข้าใจ แตะคำตอบด้านล่าง หรือพิมพ์เป็นคำก็ได้',
  nn_rng:'{n} อยู่นอกช่วงที่ข้าเช็กได้ ขอเป็นตัวเลขตั้งแต่ {lo} ถึง {hi}',
  r_amb:'{n}% ของพอร์ตทั้งหมดต่อไม้ หรือ ${n} ต่อไม้',r_pct:'{n}% ของพอร์ต',r_usd:'${n} ต่อไม้',
  c_wr:'มาเช็กแบบคนขี้สงสัยกัน เขาอ้างว่าวินเรทเท่าไหร่',
  c_n:'จากกี่ไม้ มีให้ดูจริง หรือแค่ตัวเลขในโพสต์',c_n_x:'ไม่ได้บอก',
  c_rr:'ตอนชนะได้เยอะแค่ไหน เทียบกับตอนแพ้',c_rr_b:'ชนะได้ 2 เท่าของที่แพ้',c_rr_s:'พอๆ กัน',c_rr_l:'แพ้ 2 เท่าของที่ชนะ',c_rr_x:'ไม่ได้บอก',
  c_sh:'ข้อสุดท้าย เขาโชว์ทุกไม้ หรือโชว์แค่ไม้ชนะกับสลิปถอนเงิน',c_sh_a:'โชว์ทุกไม้ แบบสด',c_sh_p:'แค่สลิป / ภาพแคป',c_sh_x:'ไม่แน่ใจ',
  c_r1:'จากแค่ {n} ไม้ วินเรท {wr} ของจริงอาจอยู่ตรงไหนก็ได้ ตั้งแต่ {lo} ถึง {hi} นี่คือช่วงที่ซื่อตรง (มั่นใจ 95%)',
  c_r1x:'ไม่บอกจำนวนไม้ ก็ไม่มีหลักฐาน แค่โยนเหรียญ 10 ครั้ง ยังได้ {wr} ขึ้นไป {coin} ของเวลาเลย',
  c_coin:'แค่โยนเหรียญ {n} ครั้ง ก็ได้ {wr} ขึ้นไป {coin} ของเวลา',
  c_be:'ที่ R:R ระดับนี้ เขาต้องชนะ {be} แค่เพื่อเท่าทุน',
  c_be_ok:'ขนาดขอบล่าง ({lo}) ยังเกินจุดเท่าทุน แปลว่า edge น่าจะมีจริง ทีนี้ถามต่อว่าเขารอดมานานแค่ไหน และออกไม้ใหญ่แค่ไหน',
  c_be_bad:'ขอบล่าง ({lo}) ต่ำกว่าจุดเท่าทุน edge จึงยังพิสูจน์ไม่ได้ อาจแค่ดวงดี',
  c_be_neg:'ซึ่งสูงกว่าวินเรทที่เขาอ้างอีก ระบบนี้ขาดทุนแม้ทุกตัวเลขจะจริง',
  c_nor:'วินเรทที่ไม่บอก R:R ไม่มีความหมาย ถ้าตอนแพ้เสียมากกว่าตอนชนะ 3 เท่า ต่อให้ชนะ 67% ก็ยังขาดทุน (จุดเท่าทุนคือ 75%)',
  c_pay:'สลิปถอนเงินคือการโชว์แต่คนรอด เจ้าเห็นแต่ผู้ชนะ ไม่เห็นชาเลนจ์ที่สอบตกหรือพอร์ตที่แตก ลองถามเขาว่าตกไปกี่รอบ',
  c_hi:'วินเรทเกิน 85% ส่วนใหญ่มาจากการเลื่อน SL ไม่ตั้ง SL หรือถัวขาดทุน แบบนี้ชนะทีละนิดบ่อยๆ แล้วแพ้ทีเดียวหมดพอร์ต',
  c_go:'จำลองตามที่เขาอ้าง',c_go_lo:'จำลองกรณีแย่สุด ({lo})',c_again:'เช็กอีกเคส',
  c_fig:'อ้าง {wr} ช่วงจริง {lo} ถึง {hi} จุดเท่าทุน {be}',c_fig_nb:'อ้าง {wr} ช่วงจริง {lo} ถึง {hi}',
  b_bal:'เสียใจด้วยเรื่องพอร์ตนะ มาดูกันว่าเกิดอะไรขึ้นจริงๆ ข้าไม่ตัดสินเจ้าหรอก ในพอร์ตมีเงินเท่าไหร่',
  b_sym:'เทรดตัวไหนอยู่',b_oth:'ตัวอื่น',
  b_lot:'ปกติออกไม้กี่ล็อต',
  b_stop:'ตั้ง SL ห่างแค่ไหน',b_stop_g:'ตั้ง SL ห่างแค่ไหน นับเป็นดอลลาร์ของราคาทอง',b_nostop:'ไม่ได้ตั้ง',
  b_add:'ตอนไม้สวนทาง เจ้าเปิดไม้เพิ่มหรือเพิ่มล็อตไหม',b_add_y:'ใช่ เปิดเพิ่ม',b_add_e:'EA / Grid เปิดให้',b_add_n:'ไม่ เทรดทีละไม้',
  b_risk:'แพ้แต่ละไม้เสียประมาณ {loss} คิดเป็น {rp} ของพอร์ตต่อไม้',
  b_g1:'ขนาดนี้ระวังดีแล้ว',
  b_g2:'ขนาดนี้เริ่มเสี่ยง รอดได้ แต่เจอแพ้ติดกันตามปกติก็เจ็บ',
  b_g3:'ขนาดนี้ใหญ่เกินไป แพ้ติดกันตามปกติก็กินพอร์ตไปก้อนใหญ่',
  b_how:'ข้อสุดท้าย พอร์ตหมดแบบไหน',b_how_f:'เร็ว หมดในไม่กี่ไม้หรือไม่กี่วัน',b_how_s:'ช้าๆ ค่อยๆ ลดลง',
  b_k:'แพ้ติดกัน {k} ไม้ พอร์ตจะหายไปครึ่งหนึ่ง ถ้าวินเรท 50% การแพ้ติดกันขนาดนั้นจะเกิดภายใน 200 ไม้ {p} ของเวลา',
  b_k_s:'ต้องแพ้ติดกัน {k} ไม้พอร์ตถึงจะหายครึ่ง ที่ขนาดนี้แพ้ติดกันอย่างเดียวจึงทำพอร์ตแตกไม่ได้',
  b_v_add_big:'มีสองอย่างรวมกัน ขนาดไม้ใหญ่อยู่แล้ว แล้วยังเปิดเพิ่มตอนแพ้ให้ขนาดจริงใหญ่ขึ้นอีก จนราคาวิ่งสวนครั้งเดียวพอร์ตก็หมด',
  b_k1:'ที่ขนาดนี้ แพ้ไม้เดียวพอร์ตหายครึ่งหนึ่งหรือมากกว่า',
  b_ns:'ไม่ตั้ง SL แปลว่าความเสี่ยงคือทั้งพอร์ต ราคาวิ่งสวน {d} พอร์ตก็หมด และ {sym} วิ่งประมาณ {day} ได้ในวันเดียวบ่อยๆ',
  b_add_t:'การเปิดเพิ่มตอนแพ้ซ่อนขนาดจริงไว้ เปิด 3 ไม้ ไม้ละ {lot} ล็อต ก็คือถือ {lot3} ล็อต ชนะบ่อยก็จริง จนเจอราคาที่วิ่งไปแล้วไม่กลับมา',
  b_safe:'ถ้าจะเสี่ยง 1% ด้วย SL เท่านี้ ควรออกประมาณ {lot} ล็อต',
  b_v_ns:'สรุปคือไม่ใช่เพราะเจ้าขาดวินัย ไม่มี SL ราคาวิ่งสวนครั้งเดียวก็พอแล้ว',
  b_v_size:'สรุปคือไม่ใช่เพราะเจ้าขาดวินัย แต่เพราะขนาดไม้',
  b_v_add:'สรุปคือขนาดไม้ตอนเริ่มไม่ใช่ปัญหา ปัญหาคือการเปิดเพิ่มตอนแพ้ ขนาดจริงโตขึ้นเรื่อยๆ จนราคาวิ่งสวนครั้งเดียวพอร์ตก็หมด',
  b_v_edge:'สรุปคือไม่ใช่เรื่องขนาดไม้ แพ้ไม้ละนิดและไม่เปิดเพิ่ม พอร์ตจะค่อยๆ หมดแบบนี้ได้ก็ต่อเมื่อระบบไม่มี edge เทรดไปหลายไม้ ขาดทุนรวมค่าสเปรดและค่าธรรมเนียมมากกว่ากำไร ขนาดไม้แค่กำหนดว่าจะหมดเร็วหรือช้า',
  b_v_odd:'งั้นตัวเลขนี้อธิบายไม่ได้ เสี่ยงไม้ละ {rp} แพ้ไม่กี่ไม้พอร์ตไม่หมด วันที่แย่ต้องมีอะไรต่างไป เช่น เลื่อนหรือเอา SL ออก ออกล็อตใหญ่ขึ้น เปิดไม้เพิ่ม หรือราคากระโดดข้าม SL',
  b_v_unk:'ที่ขนาดนี้ ขนาดไม้อย่างเดียวทำพอร์ตแตกไม่ได้ เหลือผู้ต้องสงสัยสองตัว คือระบบไม่มี edge (พอร์ตค่อยๆ หมด) หรือมีไม้ที่ผิดแผน (เลื่อน SL ออกล็อตใหญ่ขึ้น เปิดไม้เพิ่ม)',
  b_also_edge:'พอร์ตที่ค่อยๆ หมดยังบอกด้วยว่าระบบอาจไม่มี edge ลองเทียบวินเรทกับ R:R ดู',
  b_edge_c:'ระบบเรามี edge ไหม',
  b_go:'ลองความเสี่ยงนี้ในเครื่องคำนวณ',b_go_x:'ทดสอบ Grid ในโหมดโปร',b_go_ns:'ทดสอบแบบไม่ตั้ง SL ในโหมดโปร',b_safe_c:'ขอดูขนาดที่ปลอดภัยกว่า',
  b_fig:'เสี่ยงต่อไม้ {rp} โซน: ไม่เกิน 1% ระวังดี, 1–2% เริ่มเสี่ยง, เกิน 2% ใหญ่เกินไป',
  s_bal:'มาคำนวณขนาดไม้กัน ในพอร์ตมีเงินเท่าไหร่',s_risk:'ยอมเสียได้กี่เปอร์เซ็นต์ของพอร์ตต่อไม้',
  s_res:'เสี่ยง {rp} ของ {bal} คือเสีย {loss} ต่อไม้ ถ้า SL ห่าง {stop} บน {sym} ควรออกประมาณ {lot} ล็อต',
  s_min:'ต่ำกว่าล็อตเล็กสุด (0.01) ถ้าจะเทรด 0.01 ต้องรับความเสี่ยง {rp2} ได้ หรือเติมพอร์ตก่อน',
  s_note:'นี่คือคณิตศาสตร์ ไม่ใช่คำแนะนำ SL ต้องมาจากแผนก่อน แล้วค่อยได้ขนาดไม้จาก SL ห้ามทำกลับกัน',
  s_again:'คำนวณไม้อื่น',
  p_wr:'มาดูโอกาสกัน วินเรทของเจ้าเท่าไหร่',p_rr:'แล้ว R:R ล่ะ (กำไรเฉลี่ย ÷ ขาดทุนเฉลี่ย)',p_risk:'เสี่ยงต่อไม้กี่เปอร์เซ็นต์ของพอร์ต',p_acct:'บัญชี challenge ขนาดเท่าไหร่',
  p_big:'เสี่ยงไม้ละ {r} แพ้ไม้สองไม้ก็ชนกฎขาดทุนรายวัน (−5%) หรือขาดทุนรวม (−10%) แล้ว แบบนี้คือเสี่ยงดวงกับค่าสมัคร ไม่ใช่แผน',
  p_res:'จำลองชาเลนจ์ 4,000 รอบ (เป้า +8% ขาดทุนสูงสุด −10% ขาดทุนต่อวัน −5%) เจ้าผ่าน {pass}',
  p_exp:'edge ของเจ้าคือ {e} ต่อความเสี่ยงที่ลงไป {more}',p_neg:'ตัวเลขของเจ้าขาดทุนโดยเฉลี่ย ถ้าผ่านก็คือดวง',p_pos:'',
  p_tip:'เสี่ยงน้อยผ่านบ่อยกว่าแต่ช้ากว่า เสี่ยงเยอะก็เหมือนโยนเหรียญพร้อมจ่ายค่าสมัคร',
  p_lo:'ลองเสี่ยง {r}',p_hi:'ลองเสี่ยง {r}',p_go:'เปิดตัวเลขในเครื่องคำนวณ',p_why:'ทำไมคนส่วนใหญ่สอบตก',
  p_fig:'ผ่าน {pass} ตก {fail} จากชาเลนจ์จำลอง 4,000 รอบ',
  f_same:'ผลจากเครื่องคำนวณ: โอกาสพอร์ตแตก {ruin} โอกาสรอด {surv} ใน {h} ไม้',
  f_chg:'เจ้าเปลี่ยน{what} แล้ว โอกาสพอร์ตแตกเปลี่ยนจาก {a} เป็น {b}',
  f_ok:'แบบนี้รอดได้ คุมขนาดไว้ที่ระดับนี้',f_warn:'ยังไม่มั่นคง ลดความเสี่ยงลงครึ่งหนึ่งมักช่วยได้มากสุด',f_bad:'เปราะมาก แพ้ติดกันชุดเดียวก็จบที่ขนาดนี้',f_noedge:'ตัวเลขชุดนี้ไม่มี edge ขนาดไม้ช่วยไม่ได้ แค่เปลี่ยนว่าจะหมดเร็วหรือช้า',
  f_thin:'โอกาสพอร์ตแตกต่ำ แต่แอปยังเตือนอยู่ เพราะจำนวนไม้น้อยไป หรือ edge บางเกินกว่าจะเชื่อได้',f_check:'ผลนี้แปลว่าอะไร',f_half:'ลดความเสี่ยงลงครึ่ง',f_worst:'วินเรทกรณีแย่สุด',f_back:'กลับไปเครื่องคำนวณ',
  w_wr:'วินเรท',w_rr:'R:R',w_risk:'ความเสี่ยง',w_n:'จำนวนไม้',
  sig:'ข้าไม่บอกจังหวะเทรด ไม่บอกซื้อหรือขาย ไม่บอกจุดเข้าหรือเป้า ไม่มีใครรู้แท่งเทียนถัดไป ใครขายความมั่นใจแบบนั้นนั่นแหละสัญญาณอันตราย ที่ข้าช่วยได้คือทำให้การทายผิดครั้งเดียวทำร้ายเจ้าไม่ได้',
  sig_c1:'เช็กขนาดล็อตของข้า',sig_c2:'ดูให้ออกว่ากูรูปลอม',
  laugh:'555 ข้าถือว่าตกลงนะ อยากเช็กอะไรดี',
  st_hi:'ว่าไง',st_gm:'อรุณสวัสดิ์',st_ga:'สวัสดียามบ่าย',st_ge:'สวัสดียามเย็น',
  st_how:'สบายดี ขอบใจที่ถาม ข้าเป็นสคริปต์ ทุกวันเลยดีเหมือนกันหมด แล้วเจ้าล่ะ เทรดเป็นไงบ้าง',
  st_eat:'ข้ากินแต่ตัวเลข เจ้ากินข้าวให้อิ่มก่อนนะ หิวแล้วเทรดมักเข้าไม้มั่ว',
  st_bye:'ดูแลตัวเองนะ พรุ่งนี้ก็รักษาพอร์ตให้ดี',st_gn:'ฝันดี ปิดกราฟแล้วไปนอน ตลาดไม่หนีไปไหน',
  st_ok:'ได้เลย มีอะไรให้เช็กอีกไหม',st_ok_f:'ได้',
  st_bot:'ข้าเป็นสคริปต์ ไม่ใช่ AI และไม่ใช่คน ตอบได้เฉพาะเรื่องที่มีในรายการ เลยไม่มั่ว แต่ก็คุยได้ไม่ทุกเรื่อง',
  st_nice:'ขอบใจ ขอบคุณข้าที่ดีที่สุดคือออกไม้เล็กๆ แล้วอยู่รอดในตลาด',
  st_rude:'ก็จริง ข้าเป็นสคริปต์ รู้แค่ไม่กี่เรื่อง บอกคนทำได้ว่าอยากให้ตอบเรื่องไหน ข้าจะได้เรียนรู้',
  st_joke:'มุกเดียวที่ข้ามี: เทรดเดอร์ที่ไม่ตั้ง stop loss จบแล้ว นั่นแหละมุก ข้าเก่งเรื่องความเสี่ยงมากกว่าเรื่องตลก',
  st_back:'กลับมาที่คำถาม:',
  sf_c1:'เสียใจจริงๆ ที่ต้องเจอเรื่องหนักแบบนี้ การเสียเงินแบบนี้เจ็บปวดมาก รู้สึกแบบนี้เป็นเรื่องเข้าใจได้ ที่นี่เป็นแค่สคริปต์ ไม่ใช่คน เลยช่วยได้ไม่เท่าคนจริงๆ แต่ไม่ต้องผ่านเรื่องนี้คนเดียวนะ',
  sf_c2:'ตอนนี้ปลอดภัยอยู่ไหม',
  sf_c3:'ถ้ารู้สึกว่าอาจทำร้ายตัวเองตอนนี้ โทร 1669 (การแพทย์ฉุกเฉิน) หรือ 191 (ตำรวจ) หรือไปโรงพยาบาลที่ใกล้ที่สุด',
  sf_c4:'อยากคุยกับใครสักคนตอนนี้ โทรสายด่วนสุขภาพจิต 1323 ฟรี 24 ชั่วโมง หรือสมาคมสะมาริตันส์แห่งประเทศไทย 02-113-6789 (ไทยหรืออังกฤษ เช็กเวลาทำการก่อน)',
  sf_c5:'ปัญหาเงินยังมีทางแก้ และมีหน่วยงานช่วยเรื่องหนี้ ชีวิตสำคัญกว่าเทรดไหนๆ',
  sf_not:'โทร 1669 ตอนนี้เลย หรือไปโรงพยาบาลที่ใกล้ที่สุด ถ้ามีคนที่ไว้ใจอยู่ใกล้ๆ ไปหาหรือโทรหาเขาตอนนี้ ถ้าอยากคุย โทร 1323 ได้ตลอด 24 ชั่วโมง',
  sf_ok:'ดีแล้ว โทร 1323 ได้ทุกเมื่อ แม้แค่อยากมีคนคุยด้วย พร้อมเมื่อไหร่ค่อยมาดูเรื่องเงินกันใจเย็นๆ หรือวันนี้พักก่อนก็ได้',
  sf_t2:'ฟังดูหนักมากเลย ขาดทุนแบบนี้หลายคนก็รู้สึกแบบเดียวกัน ขอถามตรงๆ นะ ตอนนี้มีความคิดอยากจบชีวิตหรือทำร้ายตัวเองไหม ถ้ามี โทร 1323 ได้ฟรี 24 ชั่วโมง',
  sf_fine:'โอเค ขอบใจที่บอก ถ้าเมื่อไหร่รู้สึกแย่ลง โทร 1323 ได้ตลอด 24 ชั่วโมง อยากมาดูกันไหมว่าเกิดอะไรขึ้น หรือพักก่อน',
  sf_light:'หนักเลย ถ้ารู้สึกแบบนั้นจริงๆ โทรสายด่วนสุขภาพจิต 1323 ได้ฟรี 24 ชั่วโมง อยากมาดูกันไหมว่าพอร์ตเกิดอะไรขึ้น',
  sf_harm:'เรื่องนี้ช่วยไม่ได้ ถ้ามีใครตกอยู่ในอันตราย โทร 191 ตอนนี้ ถ้าโกรธจากการขาดทุนจนคุมไม่อยู่ วันนี้ถอยออกจากจอก่อน',
  sf_help:'อยู่ตรงนี้ ถ้ามีใครตกอยู่ในอันตรายตอนนี้ โทร 1669 ไม่อย่างนั้นเล่ามาได้ว่าเกิดอะไรขึ้น หรือเลือกหัวข้อ:',
  sf_safe:'ตอนนี้ปลอดภัย',sf_notc:'ตอนนี้ไม่ปลอดภัย',sf_again:'ดูเบอร์อีกครั้ง',sf_yes:'มี กำลังคิดแบบนั้น',sf_no:'ไม่มี ไม่เป็นไร',
  nav_back:'ย้อนกลับไปหนึ่งข้อ',nav_first:'นี่คือข้อแรกแล้ว',nav_restart:'เริ่มเช็กนี้ใหม่',nav_cancel:'หยุดเช็กนี้แล้ว',
  nav_fresh:'ได้เลย เลือกว่าจะเริ่มตรงไหน หรือแตะปุ่ม ↻ ด้านบนเพื่อล้างแชตทั้งหมด',
  idk_need:'กะคร่าวๆ ก็ได้ เช่น {ex}',fix_ok:'แก้{f}เป็น {v} แล้ว',f_bal:'ทุน',f_risk:'ความเสี่ยงต่อไม้',f_stop:'SL',f_wr:'วินเรท',f_n:'จำนวนไม้',f_rr:'R:R',f_lot:'ขนาดล็อต',f_acct:'บัญชีชาเลนจ์',f_sym:'ตัวที่เทรด',f_x:'คำตอบล่าสุด',
  lost:'งงใช่ไหม ไม่เป็นไร ข้าช่วยเรื่องพวกนี้ได้:',
  link:'ข้าเปิดลิงก์ไม่ได้ ทุกอย่างอยู่ในเบราว์เซอร์ของเจ้า ถ้าเป็นผลงานเทรด บอกวินเรทกับจำนวนไม้มา เช่น "70% จาก 50 ไม้" แล้วข้าจะเช็กให้',
  gib:'ดูเหมือนพิมพ์พลาด แตะหัวข้อด้านล่าง หรือพิมพ์ใหม่สั้นๆ ก็ได้',
  long:'ขอบใจที่เล่ามา ข้าเป็นสคริปต์ จับได้แค่คำสำคัญ ไม่ใช่ทั้งเรื่อง อันไหนใกล้ที่สุด',
  e_sad:'วันนี้หนักเหรอ ถ้าเป็นเรื่องขาดทุน ข้าช่วยหาสาเหตุได้ ไม่ตัดสินกัน',
  num_q:'ทุน {n} ใช่ไหม เลือกว่าจะเช็กอะไร:',
  thb:'ข้าคิดเป็นดอลลาร์: {b} บาท ประมาณ {u} (คิดคร่าวๆ 33 บาทต่อดอลลาร์)',st_how_f:'สบายดี ขอบใจ',st_what:'มีอะไรให้ข้าช่วยเช็กไหม',
  thanks:'ยินดีเสมอ รอดก่อน รวยทีหลัง',
  greet:'ว่าไง มีเรื่องอะไรให้ช่วย',
  lang_done:'เปลี่ยนเป็นภาษาไทยแล้ว',
  dont:'เรื่องนี้ข้าช่วยไม่ได้ ข้ารู้แค่เรื่องความเสี่ยงกับการรอด',
  }};
const L=(k,v)=>{const s=(T[LG()][k]!==undefined?T[LG()][k]:T.en[k]);if(s===undefined)return k;return v?s.replace(/\{(\w+)\}/g,(m,n)=>v[n]!==undefined?v[n]:m):s;};

/* ================= knowledge cards =================
   k: words that point strongly at the topic (3 points each), w: weaker hints (1 point). Matching is on the cleaned text;
   English words match whole words (with a small typo allowance on long words), Thai matches as text. */
const CARDS=[
 {id:'wr',k:['win rate','winrate','win%','วินเรท','วินเรต','อัตราชนะ','เปอร์เซ็นต์ชนะ'],w:['win','wins','ชนะ','%'],
  en:'A win rate alone says nothing. What matters is win rate together with how big the wins are next to the losses (R:R). 90% wins at 1:10 loses money; 35% wins at 3:1 makes money.',
  th:'วินเรทอย่างเดียวไม่บอกอะไรเลย ต้องดูคู่กับว่าตอนชนะได้มากแค่ไหนเทียบกับตอนแพ้ (R:R) ชนะ 90% แต่ได้ 1 เสีย 10 ก็ขาดทุน ชนะ 35% แต่ได้ 3 เสีย 1 กลับกำไร',
  c:['f:claim','card:rr']},
 {id:'rr',k:['ได้นิดเดียว','เสียทีเยอะ','กำไรน้อยขาดทุนเยอะ','small wins big losses','win small lose big','r:r','rr','risk reward','risk:reward','reward to risk','risk to reward','อาร์อาร์','กำไรต่อขาดทุน'],w:['reward','ratio'],
  en:'R:R compares your average win with your average loss. Break-even win rate = 1 ÷ (1 + R:R): at 2:1 you need 33%, at 1:1 you need 50%, at 1:2 you need 67%.',
  th:'R:R คือกำไรเฉลี่ยเทียบกับขาดทุนเฉลี่ย วินเรทเท่าทุน = 1 ÷ (1 + R:R) ที่ 2:1 ต้องชนะ 33% ที่ 1:1 ต้องชนะ 50% ที่ 1:2 ต้องชนะ 67%',
  c:['f:claim','card:edge']},
 {id:'edge',k:['expectancy','edge','positive expectancy','ความได้เปรียบ','ค่าคาดหวัง','อีดจ์'],w:['profit factor','average'],
  en:'Edge = win rate × average win − loss rate × average loss. Positive means each trade earns a little on average, but it only shows up over many trades. Over 20 trades, luck is louder than edge.',
  th:'edge = วินเรท × กำไรเฉลี่ย − อัตราแพ้ × ขาดทุนเฉลี่ย ถ้าเป็นบวก แต่ละไม้ได้เล็กน้อยโดยเฉลี่ย แต่จะเห็นผลก็ต่อเมื่อเทรดหลายไม้ ใน 20 ไม้ ดวงยังดังกว่า edge',
  c:['card:sample','a:calc']},
 {id:'sample',k:['how many trades','sample size','enough trades','กี่ไม้ถึงพอ','จำนวนไม้','กี่ไม้','พอไหม'],w:['sample','trades','ไม้'],
  en:'Under about 30 trades a result is mostly luck. Around 100 a win rate starts to mean something, and even then the true rate can sit 10 points either side.',
  th:'ต่ำกว่าประมาณ 30 ไม้ ผลส่วนใหญ่คือดวง ราว 100 ไม้วินเรทเริ่มมีความหมาย และถึงอย่างนั้น ของจริงก็ยังห่างได้ 10 จุดทั้งบนและล่าง',
  c:['f:claim','card:bt']},
 {id:'dd',k:['drawdown','draw down','max dd','ดรอว์ดาวน์','ดรอดาวน์','ขาดทุนสะสม'],w:['dd','ติดลบ'],
  en:'Drawdown is the drop from the account\'s peak. The way back is steeper than the way down: −20% needs +25%, −50% needs +100%, −80% needs +400%.',
  th:'Drawdown คือการลดลงจากจุดสูงสุดของพอร์ต ขาขึ้นกลับชันกว่าขาลง −20% ต้อง +25% −50% ต้อง +100% −80% ต้อง +400%',
  c:['card:streak','a:calc']},
 {id:'ruin',k:['risk of ruin','ruin','chance to blow','โอกาสพอร์ตแตก','โอกาสล้างพอร์ต'],w:['survive','รอด'],
  en:'Risk of ruin is the chance that a run of losses takes the account below the point you can recover from. It depends on risk per trade far more than on win rate. The calculator simulates 10,000 futures to estimate it.',
  th:'Risk of ruin คือโอกาสที่การแพ้ติดกันพาพอร์ตลงไปต่ำกว่าจุดที่กู้คืนได้ ขึ้นกับความเสี่ยงต่อไม้มากกว่าวินเรทเยอะ เครื่องคำนวณจำลองอนาคต 10,000 แบบเพื่อประมาณค่านี้',
  c:['a:calc','f:blow']},
 {id:'mart',k:['ทบไม้','ทบลอต','ทบล็อต','ถัวต่อ','ถัว','ถัวไม้','ถัวดีไหม','average down','martingale','grid','average down','averaging down','double down','มาติงเกล','มาร์ติงเกล','กริด','ถัวขาดทุน','ถัวเฉลี่ย','แก้ไม้','เบิ้ลล็อต','เบิ้ลไม้'],w:['ถัว','double','เบิ้ล'],
  en:'Adding to losers or doubling the lot wins often and loses rarely, but the rare loss is the whole account. A 90%+ win rate with smooth equity is the classic sign. Expert mode can stress-test a grid with your settings.',
  th:'เปิดเพิ่มตอนแพ้หรือเบิ้ลล็อต ชนะบ่อย แพ้นานๆ ที แต่แพ้ทีเดียวคือทั้งพอร์ต วินเรท 90% ขึ้นไปกับกราฟพอร์ตเรียบๆ คืออาการคลาสสิก โหมดโปรทดสอบ Grid ด้วยค่าของเจ้าได้',
  c:['a:x_grid','f:blow']},
 {id:'stuck',k:['ไส้แตก','ถือรอ','เฝ้าดอย','รอกลับมา','เดี๋ยวก็กลับ','ดอยสูง','ดอยลึก','will come back','it always comes back','losing position','losing trade','floating loss','in the red','underwater','stuck in a trade','trade is negative','position is negative','position in loss','how to fix my trade','recover my trade','ติดลบ','ติดดอย','ไม้ติดลบ','ออเดอร์ติดลบ','โพสิชั่นติดลบ','ถือขาดทุน','แก้พอร์ต','แก้ออเดอร์','กู้พอร์ต','ขาดทุนลอย'],w:['negative','fix','recover','ลบ','ดอย','แก้'],
  en:'I can\'t tell you what to do with an open trade: that would be a trade call. What I can do is the honest question first: if price keeps going against you, how much of the account goes? The usual "fixes" (moving or removing the stop, adding to the loser, waiting for it to come back) all make that number bigger. Decide your exit on today\'s numbers, not on the hope that it returns.',
  th:'ข้าบอกไม่ได้ว่าไม้ที่เปิดอยู่ควรทำยังไง เพราะนั่นคือการบอกจังหวะเทรด แต่ข้าถามคำถามที่ต้องตอบก่อนได้: ถ้าราคายังวิ่งสวนต่อ พอร์ตจะหายไปเท่าไร? วิธี "แก้ไม้" ที่คนชอบใช้ ทั้งเลื่อนหรือเอา SL ออก ถัวเพิ่ม หรือรอให้ราคากลับ ล้วนทำให้ตัวเลขนั้นใหญ่ขึ้น ตัดสินจุดออกจากตัวเลขวันนี้ ไม่ใช่จากความหวังว่าราคาจะกลับมา',
  c:[{id:'f:blow',en:'How much could this trade cost me?',th:'ไม้นี้เสียได้สูงสุดเท่าไร?'},'card:mart','card:nosl']},
 {id:'nosl',k:['no stop','no sl','without stop','without sl','never use stop','stoploss','no stoploss','dont use stop','without stoploss','ไม่ตั้งเอสแอล','ไม่ใส่สตอป','ไม่ใส่สต็อป','ไม่ตั้งสตอปลอส','ไม่ตั้ง sl','ไม่ตั้งsl','ไม่ใส่ sl','ไม่มี sl','ไม่ตั้งสต็อป','ไม่คัท','ไม่คัทลอส','ลากยาว','ไม่ตัดขาดทุน','ไม่ตั้งสตอป'],w:['hold','ถือยาว'],
  en:'Without a stop, the risk on every trade is the whole account. It feels safe because most trades come back. The one that doesn\'t decides everything.',
  th:'ไม่ตั้ง SL ความเสี่ยงทุกไม้คือทั้งพอร์ต รู้สึกปลอดภัยเพราะส่วนใหญ่ราคากลับมา แต่ไม้เดียวที่ไม่กลับมาคือตัวตัดสินทุกอย่าง',
  c:['a:x_nostop','f:blow']},
 {id:'lev',k:['what is margin','free margin','margin level','มาร์จิ้นคืออะไร','leverage','เลเวอเรจ','เลเวอร์เรจ','เลฟเวอเรจ','1:500','1:1000','1:2000'],w:['margin','มาร์จิ้น'],
  en:'Leverage doesn\'t set your risk. Lot size and stop distance do. High leverage only lets you open a bigger lot than your account should carry.',
  th:'Leverage ไม่ได้กำหนดความเสี่ยง ขนาดล็อตกับระยะ SL ต่างหากที่กำหนด Leverage สูงแค่ทำให้เปิดล็อตใหญ่เกินกว่าที่พอร์ตควรแบกได้',
  c:['f:size','card:pip']},
 {id:'pip',k:['what is a pip','what is pip','pip','พิพ','ปิ๊ป','pip value','per pip','ค่าต่อจุด','จุดละ','pip ละ','pipละ'],w:['pip','pips','จุด'],
  en:'Roughly: 1.00 lot of EURUSD moves $10 per pip, 0.01 lot moves $0.10. On gold (XAUUSD), 1.00 lot moves $100 for every $1 the price moves.',
  th:'โดยประมาณ 1.00 ล็อตของ EURUSD ขยับจุดละ $10 ส่วน 0.01 ล็อตขยับจุดละ $0.10 ทอง (XAUUSD) 1.00 ล็อตขยับ $100 ทุกๆ $1 ที่ราคาเปลี่ยน',
  c:['f:size']},
 {id:'propbiz',k:['how prop firms make money','prop firm scam','prop firm business','ค่าสมัคร prop','prop firm หลอก','พร็อพเฟิร์มหลอก'],w:['fee','ค่าสมัคร','business','หากิน','scam','หลอก'],
  en:'Most prop firms earn mainly from challenge fees, because most attempts fail. Payout posts are the few who passed. A fair question for any firm: what share of buyers ever get paid?',
  th:'Prop firm ส่วนใหญ่ได้เงินหลักจากค่าสมัครชาเลนจ์ เพราะคนส่วนใหญ่สอบตก โพสต์โชว์ถอนเงินคือคนส่วนน้อยที่ผ่าน คำถามที่ควรถามทุกเจ้า: คนซื้อกี่เปอร์เซ็นต์ที่เคยได้ถอนจริง',
  c:['f:prop','f:claim']},
 {id:'proof',k:['ส่งพอร์ต','payout proof','screenshot','certificate','สลิปถอน','สลิป','ภาพแคป','แคปกำไร','โชว์กำไร','โชว์พอร์ต'],w:['proof','payout','หลักฐาน'],
  en:'A screenshot shows one moment, picked by the person selling. Real proof is a full live track record: every trade, the drawdowns, over months. Ask for the failures, not the wins.',
  th:'ภาพแคปคือแค่ช่วงเวลาเดียวที่คนขายเลือกมาโชว์ หลักฐานจริงคือประวัติเทรดแบบสดครบทุกไม้ รวม drawdown ต่อเนื่องหลายเดือน ขอดูไม้ที่แพ้ ไม่ใช่ไม้ที่ชนะ',
  c:['f:claim','card:scam']},
 {id:'fast',k:['กำไรวันละ','money fast','make money fast','get rich','rich quick','quick money','easy money','หาเงินเร็ว','รวยไว','รวยทางลัด','10% a day','10% per day','10% daily','วันละ 10%','วันละ10%','x2','double my account','รวยเร็ว','ทบต้น','compound'],w:['per day','วันละ','ต่อวัน'],
  en:'10% a day would turn $100 into over $500,000 in 90 trading days. Nobody does that for long; the promise itself is the warning. Real funds are happy with 10–20% a year.',
  th:'วันละ 10% จะเปลี่ยน $100 เป็นกว่า $500,000 ใน 90 วันทำการ ไม่มีใครทำได้นาน คำสัญญาแบบนี้คือสัญญาณเตือนเอง กองทุนจริงพอใจกับ 10–20% ต่อปี',
  c:['card:scam','f:claim']},
 {id:'kelly',k:['kelly','kelly criterion','optimal size','optimal f'],w:[],
  en:'Kelly gives the size that grows an account fastest if your numbers are exactly right. They never are, so even pros use a quarter or half of it. Expert mode shows the Kelly curve for your numbers.',
  th:'Kelly คือขนาดที่ทำให้พอร์ตโตเร็วสุด ถ้าตัวเลขของเจ้าถูกเป๊ะ ซึ่งไม่เคยถูกเป๊ะ มือโปรจึงใช้แค่ครึ่งหรือหนึ่งในสี่ โหมดโปรแสดงกราฟ Kelly ของตัวเลขเจ้าได้',
  c:['a:x','f:size']},
 {id:'streak',k:['losing streak','loss streak','losses in a row','แพ้ติดกัน','เสียติดกัน','แพ้ติด','ขาดทุนติดกัน'],w:['streak','ติดกัน'],
  en:'Streaks are longer than they feel. At a 50% win rate, 7 losses in a row happen within 200 trades {p7} of the time. Size so the longest streak you expect costs less than a quarter of the account.',
  th:'การแพ้ติดกันยาวกว่าที่รู้สึก ที่วินเรท 50% แพ้ติด 7 ไม้เกิดขึ้นภายใน 200 ไม้ {p7} ของเวลา ตั้งขนาดไม้ให้การแพ้ติดกันที่ยาวที่สุดที่คาดไว้ กินพอร์ตไม่ถึงหนึ่งในสี่',
  c:['f:blow','a:calc']},
 {id:'bt',k:['backtest','back test','แบ็กเทสต์','แบ็คเทส','แบคเทส','ทดสอบย้อนหลัง','overfit','curve fit','optimize','optimise'],w:['history','ย้อนหลัง'],
  en:'A backtest is a start, not proof. Tweak settings enough and any strategy fits the past. Leave costs (spread, commission, slippage) in, keep the settings simple, and check it still works on data it never saw.',
  th:'Backtest คือจุดเริ่ม ไม่ใช่หลักฐาน ปรับค่าไปเรื่อยๆ ระบบไหนก็ฟิตกับอดีตได้ ใส่ต้นทุน (สเปรด ค่าคอม slippage) ด้วย ตั้งค่าให้เรียบง่าย และเช็กว่ายังใช้ได้กับข้อมูลที่ไม่เคยเห็น',
  c:['card:ft','a:app']},
 {id:'ft',k:['forward test','demo account','paper trade','ฟอร์เวิร์ดเทสต์','บัญชีทดลอง','บัญชีเดโม่','เดโม่','เดโม้','demo'],w:['forward'],
  en:'A forward test runs the plan live (demo or small real) on new data. It shows the real costs and, more importantly, whether you actually follow the rules. Compare it with the backtest before adding money.',
  th:'Forward test คือการเทรดตามแผนแบบสด (เดโม่หรือเงินจริงน้อยๆ) กับข้อมูลใหม่ จะเห็นต้นทุนจริง และที่สำคัญกว่าคือเห็นว่าเจ้าทำตามกฎได้จริงไหม เทียบกับ backtest ก่อนเติมเงิน',
  c:['card:bt','a:ready']},
 {id:'cost',k:['spread','commission','swap','slippage','สเปรด','สเปด','ค่าคอม','ค่าธรรมเนียม','ค่าสวอป'],w:['cost','fee','ต้นทุน'],
  en:'Costs are a loss you take on every trade. On small targets they eat most of the edge: a 2-pip spread on a 10-pip target is 20% gone before price moves. Expert mode subtracts them.',
  th:'ต้นทุนคือขาดทุนที่จ่ายทุกไม้ ถ้าเป้าเล็ก มันกิน edge ไปเกือบหมด สเปรด 2 จุดกับเป้า 10 จุด เท่ากับหายไป 20% ก่อนราคาจะขยับ โหมดโปรหักต้นทุนให้',
  c:['a:x','card:edge']},
 {id:'ea',k:['หุ่นยนต์เทรด','expert advisor','trading bot','trading robot','robot','อีเอ','บอทเทรด','โรบอท','ขาย ea','ea'],w:['bot','บอท','auto'],
  en:'Most EAs sold with 90%+ win rates and smooth curves are grids or martingales. Ask for the max drawdown and a live record of at least a year. Expert mode can stress-test grid settings.',
  th:'EA ที่ขายพร้อมวินเรท 90% ขึ้นไปและกราฟเรียบๆ ส่วนใหญ่คือ Grid หรือ Martingale ขอดู drawdown สูงสุดและผลสดอย่างน้อยหนึ่งปี โหมดโปรทดสอบค่า Grid ได้',
  c:['a:x_grid','card:mart']},
 {id:'sigs',k:['copy trading','copy trader','ก๊อปปี้เทรด','ก๊อปปีเทรด','ก็อปปี้เทรด','คัดลอกเทรด','signal group','vip group','telegram','copy trade','copytrade','กลุ่มสัญญาณ','กลุ่ม vip','ห้องเทรด','ก๊อปเทรด','ก็อปเทรด','ห้องvip'],w:['group','กลุ่ม','ห้อง'],
  en:'Signal groups earn from memberships, not from trading. Red flags: only wins posted, deleted losers, "limited seats", pressure to pay fast. If they were that good, they wouldn\'t need your fee.',
  th:'กลุ่มสัญญาณได้เงินจากค่าสมาชิก ไม่ใช่จากการเทรด สัญญาณอันตราย: โพสต์แต่ไม้ชนะ ลบไม้แพ้ "ที่นั่งจำกัด" เร่งให้จ่ายเร็ว ถ้าเก่งขนาดนั้นจริง คงไม่ต้องพึ่งค่าสมาชิกของเจ้า',
  c:['card:scam','f:claim']},
 {id:'scam',k:['รับแก้พอร์ต','ฝากพอร์ต','ฝากเทรด','รับเทรดให้','manage my money','fund manager','guaranteed','guarantee','การันตี','รับประกัน','ฝากเงินเทรด','เทรดแทน','บริหารพอร์ตให้','ปันผลรายเดือน','ผลตอบแทนต่อเดือน','scam','แชร์ลูกโซ่','หลอกลวง','มิจฉาชีพ'],w:['ปันผล','ผลตอบแทน','โอนเงิน','หลอก'],
  en:'Guaranteed returns, "we trade for you" and monthly payouts are the classic investment-scam shape. In Thailand, check any firm in the SEC Check First app or call the SEC on 1207 before you transfer anything.',
  th:'ผลตอบแทนการันตี "เทรดแทนให้" และปันผลรายเดือน คือรูปแบบคลาสสิกของการหลอกลงทุน ก่อนโอนเงิน เช็กบริษัทในแอป SEC Check First หรือโทรหา ก.ล.ต. ที่ 1207 ก่อนเสมอ',
  c:['card:sigs','card:fast']},
 {id:'debt',tel:1,k:['ยืมเงินแม่','ยืมเงินพ่อ','ยืมเงินเพื่อน','ยืมเงินที่บ้าน','กดบัตร','กดเงินสด','กู้แอป','แอปเงินกู้','ขายที่','จำนำ','เงินบริษัท','borrowed from my','loan app','borrowed','borrow money','borrowed money','loan','loans','loan shark','credit card','in debt','debt','debts','debt collector','กู้','กู้เงิน','กู้มาเทรด','หนี้','หนี้บัตร','เงินกู้','กู้นอกระบบ','หมวกกันน็อก','ทวงหนี้','รูดบัตร','บัตรเครดิต'],w:['owe','ยืม'],
  en:'Trading with borrowed money turns a normal losing streak into debt that stays after the account is gone. Don\'t borrow to win it back.\nFor credit-card, cash-card or personal-loan debt in Thailand, the Debt Clinic by SAM (คลินิกแก้หนี้) helps restructure it: call 1443. Threats from a lender or debt collector are a police matter: call 191.\nIf it feels like too much, the mental health hotline 1323 is free and open 24 hours.',
  th:'เทรดด้วยเงินกู้ ทำให้การแพ้ติดกันธรรมดากลายเป็นหนี้ที่ยังอยู่แม้พอร์ตหมดแล้ว อย่ากู้มาเอาคืน\nหนี้บัตรเครดิต บัตรกดเงินสด สินเชื่อส่วนบุคคล ปรึกษาคลินิกแก้หนี้ by SAM โทร 1443 ถ้าโดนเจ้าหนี้หรือคนทวงหนี้ข่มขู่ เป็นเรื่องของตำรวจ โทร 191\nถ้ารู้สึกหนักเกินไป โทรสายด่วนสุขภาพจิต 1323 ได้ฟรี 24 ชั่วโมง',
  c:['card:pause','card:gamble']},
 {id:'gamble',tel:1,k:['gambling','gamble','casino','addicted','addiction','addicted to trading','cant stop trading','cant stop','is forex gambling','การพนัน','พนัน','ติดเทรด','เลิกเทรดไม่ได้','หยุดเทรดไม่ได้','ติดพนัน','บ่อน'],w:['hooked','ติด'],
  en:'Trading with no edge, or with a size that\'s too big, works like gambling: luck decides each trade, and the costs win over time.\nWarning signs: raising size to win losses back, hiding trades from family, borrowing to trade, not being able to stop. If two of these fit, talk to someone: the mental health hotline 1323 is free, open 24 hours, and also helps with gambling problems.',
  th:'เทรดแบบไม่มี edge หรือออกไม้ใหญ่เกินไป ก็ไม่ต่างจากการพนัน ดวงตัดสินแต่ละไม้ และต้นทุนกินเงินไปเรื่อยๆ\nสัญญาณอันตราย: เพิ่มล็อตเพื่อเอาคืน ปิดบังครอบครัว กู้เงินมาเทรด หยุดเทรดไม่ได้ ถ้าตรงสองข้อขึ้นไป ลองคุยกับคนที่ช่วยได้ สายด่วนสุขภาพจิต 1323 ฟรี 24 ชั่วโมง รับปรึกษาเรื่องติดพนันด้วย',
  c:['card:edge','card:pause','card:debt']},
 {id:'scammed',tel:1,k:['ก่อนถอน','ก่อนถึงจะถอน','ถึงจะถอน','เทรดเพิ่มก่อน','ฝากเพิ่มก่อน','จ่ายภาษีก่อน','ภาษีก่อนถอน','tax before','fee before','trade more before','deposit more before','scammed','got scammed','been scammed','fee to withdraw','tax to withdraw','fraud','โดนโกง','โดนหลอก','ค่าภาษีก่อนถอน','ค่าธรรมเนียมก่อนถอน','แก๊งคอลเซ็นเตอร์','ถูกโกง','ถูกหลอก'],w:['withdraw','ถอน','โกง'],
  en:'If money is stuck, do this now:\n1) Stop sending money, including any "fee" or "tax" to unlock a withdrawal. 2) Call 1441 (the anti-online-scam centre): they can freeze the receiving account, and speed matters. 3) Keep everything: chats, transfer slips, links.\n4) File a report at thaipoliceonline.go.th. 5) For investment scams, also report to the SEC on 1207.\nAnyone who offers to get your money back for an upfront fee is almost always a second scam. Police and 1441 don\'t charge.',
  th:'ถ้าเงินติดอยู่ ทำแบบนี้ตอนนี้:\n1) หยุดโอนเงินเพิ่ม รวมถึง "ค่าธรรมเนียม" หรือ "ภาษี" เพื่อปลดล็อกการถอน 2) โทร 1441 (ศูนย์ต่อต้านการฉ้อโกงออนไลน์) เพื่อขออายัดบัญชีปลายทาง ยิ่งเร็วยิ่งดี 3) เก็บหลักฐานทั้งหมด แชต สลิป ลิงก์\n4) แจ้งความออนไลน์ที่ thaipoliceonline.go.th 5) ถ้าเป็นการหลอกลงทุน แจ้ง ก.ล.ต. ที่ 1207 ด้วย\nใครเสนอว่าจะช่วยเอาเงินคืนโดยเก็บเงินก่อน เกือบทุกครั้งคือมิจฉาชีพรอบสอง ตำรวจและ 1441 ไม่เก็บเงิน',
  c:['card:scam','menu']},
 {id:'broker',k:['best broker','which broker','good broker','recommend a broker','broker recommendation','xm','exness','ic markets','icmarkets','pepperstone','fbs','hfm','octafx','fxtm','โบรก','โบรกไหนดี','โบรกเกอร์','โบรคเกอร์'],w:['broker','brokers'],
  en:'I don\'t recommend brokers. What to check yourself: who regulates it, and whether you can find the licence on that regulator\'s own website; how withdrawals have gone for real users; and the full cost per trade (spread plus commission).\nThe Bank of Thailand warns that forex platforms offered to people in Thailand aren\'t licensed there, so Thai law gives you little protection if something goes wrong.',
  th:'ข้าไม่แนะนำโบรก สิ่งที่ต้องเช็กเอง: ใครกำกับดูแล และหาใบอนุญาตเจอบนเว็บของหน่วยงานนั้นเองไหม คนจริงถอนเงินได้ราบรื่นไหม และต้นทุนต่อไม้ทั้งหมด (สเปรดบวกค่าคอม)\nธนาคารแห่งประเทศไทยเตือนว่าแพลตฟอร์มเทรด forex ที่เปิดให้คนในไทยไม่ได้รับอนุญาตในไทย ถ้ามีปัญหา กฎหมายไทยแทบคุ้มครองไม่ได้',
  c:['card:scam','card:cost']},
 {id:'learn',k:['teach me','teach me trading','how to trade','learn to trade','learn trading','learn forex','where do i start','beginner','สอนเทรด','สอนหน่อย','เริ่มเทรดยังไง','มือใหม่','เทรดยังไง','อยากเรียนเทรด','เรียนเทรด'],w:['learn','เรียน','สอน'],
  en:'I don\'t teach entries or strategies, and nobody can teach a sure one. I teach the part that decides whether you survive: size, stop, and whether results are real. Start with the lot-size check; it\'s the one most people get wrong. The app also has short lessons.',
  th:'ข้าไม่สอนจุดเข้าหรือกลยุทธ์ และไม่มีใครสอนแบบชัวร์ได้ ข้าสอนส่วนที่ตัดสินว่าเจ้าจะรอดไหม คือขนาดไม้ SL และผลงานจริงหรือเปล่า เริ่มจากเช็กขนาดล็อต เพราะเป็นเรื่องที่คนพลาดมากที่สุด ในแอปมีบทเรียนสั้นๆ ด้วย',
  c:['f:size','card:wr','a:app']},
 {id:'minor',k:['high school','im under 18','under 18','underage','my parents account','my moms account','my dads account','parents dont know','ม.ต้น','ม.ปลาย','มัธยม','ยังเรียนอยู่','นักเรียน','บัญชีแม่','บัญชีพ่อ','บัญชีพ่อแม่','พ่อแม่ไม่รู้'],w:[],
  en:'Thanks for saying. Trading accounts are for adults (20 in Thailand, 18 with most brokers), and using a parent\'s account without asking can get you both in trouble. Learning how risk works now is a smart head start, and you can do all of it here with practice numbers. Talk it through with a parent before any real money.',
  th:'ขอบใจที่บอก บัญชีเทรดเป็นของผู้ใหญ่ (ในไทยคือ 20 ปี โบรกส่วนใหญ่ 18 ปี) และการใช้บัญชีพ่อแม่โดยไม่ขอ อาจเดือดร้อนทั้งคู่ แต่การเรียนเรื่องความเสี่ยงตั้งแต่ตอนนี้คือการออกตัวที่ฉลาด ฝึกที่นี่ด้วยตัวเลขสมมติได้หมด ก่อนใช้เงินจริง คุยกับพ่อแม่ก่อนนะ',
  c:['card:wr','card:streak','f:size']},
 {id:'human',k:['human','real person','talk to someone','talk to a person','talk to a human','speak to a human','live agent','agent','customer service','admin','แอดมิน','ขอคุยกับคน','คนจริง','เจ้าหน้าที่','คุยกับคน','ติดต่อคน'],w:[],
  en:'There\'s no person in this chat, only me, a script. The maker reads every message sent from the feedback form, so if I can\'t answer, send it there.',
  th:'ในแชตนี้ไม่มีคน มีแค่ข้าที่เป็นสคริปต์ คนทำอ่านทุกข้อความที่ส่งจากฟอร์มติชม ถ้าข้าตอบไม่ได้ ส่งไปที่นั่นได้เลย',
  c:['a:fb','menu']},
 {id:'pause',k:['take a break','stop trading','quit trading','break from trading','พักเทรด','เลิกเทรด','หยุดเทรด','พักก่อน'],w:['break','พัก'],
  en:'Taking a break is a strategy, not giving up. After a big loss or a losing streak, stop for a few days, close the app, and come back with a smaller size. Revenge trades are where accounts die. The market will still be there.',
  th:'พักไม่ใช่ยอมแพ้ แต่เป็นกลยุทธ์ หลังเสียหนักหรือแพ้ติดกัน หยุดสักสองสามวัน ปิดแอป แล้วกลับมาด้วยไม้ที่เล็กลง ไม้เอาคืนคือที่ที่พอร์ตตาย ตลาดไม่หนีไปไหน',
  c:['f:size','card:disc']},
 {id:'stress',tel:1,k:['ไม่กล้าบอกพ่อแม่','ไม่กล้าบอกแฟน','ไม่กล้าบอกที่บ้าน','ที่บ้านไม่รู้','แฟนไม่รู้','ซ้ำเติม','wife doesnt know','husband doesnt know','family doesnt know','cant tell my','stressed','stress','anxious','anxiety','cant sleep','depressed','depression','lost my house','wife left','husband left','divorce','crying','เครียด','นอนไม่หลับ','ท้อ','กังวล','ซึมเศร้า','ร้องไห้','เมียทิ้ง','ผัวทิ้ง','บ้านหลุด','ทะเลาะกับที่บ้าน'],w:['sad','เศร้า','เหนื่อย'],
  en:'Losing money is genuinely stressful. It shows up as bad sleep, a short temper and the urge to win it back fast, and that urge is the dangerous part. Step away from the charts for today.\nIf the stress stays, or your thoughts get dark, the mental health hotline 1323 is free, open 24 hours, and fine to call just to talk.',
  th:'เสียเงินแล้วเครียดเป็นเรื่องปกติ มันออกมาเป็นนอนไม่หลับ หงุดหงิดง่าย และอยากเอาคืนเร็วๆ ซึ่งตรงนั้นแหละที่อันตราย วันนี้ถอยออกจากกราฟก่อน\nถ้ายังเครียดอยู่หรือคิดไปในทางมืด โทรสายด่วนสุขภาพจิต 1323 ได้ฟรี 24 ชั่วโมง แค่อยากคุยก็โทรได้',
  c:['card:pause','f:blow']},
 {id:'disc',k:['หัวร้อน','แค้นตลาด','ใจไม่นิ่ง','ไล่ราคา','กลัวตกรถ','discipline','psychology','emotion','revenge trade','fomo','วินัย','อารมณ์','เอาคืน','จิตวิทยา','ใจร้อน'],w:['mindset','ใจ'],
  en:'Discipline means following a plan. It can\'t make an oversized trade safe. Fix the size first, then discipline has something to protect.',
  th:'วินัยคือการทำตามแผน แต่ทำให้ไม้ที่ใหญ่เกินไปปลอดภัยไม่ได้ แก้ขนาดไม้ก่อน แล้ววินัยถึงจะมีอะไรให้ปกป้อง',
  c:['f:blow','f:size']},
 {id:'privacy',k:['privacy','my data','personal data','ข้อมูลส่วนตัว','เก็บข้อมูล','ปลอดภัยไหม','ความเป็นส่วนตัว'],w:['data','ข้อมูล'],
  en:'Everything here runs in your browser. The chat and your numbers stay on this device; nothing you type is sent anywhere. Don\'t type account numbers or passwords anyway. "Clear chat" below wipes the history.',
  th:'ทุกอย่างทำงานในเบราว์เซอร์ของเจ้า แชตและตัวเลขเก็บอยู่ในเครื่องนี้ ไม่มีอะไรที่พิมพ์ถูกส่งออกไป แต่อย่างไรก็อย่าพิมพ์เลขบัญชีหรือรหัสผ่าน ปุ่ม "ล้างแชต" ด้านล่างลบประวัติได้',
  c:['menu']},
 {id:'about',k:['what can you do','help','menu','what is this','who are you','ทำอะไรได้','ช่วยอะไรได้','เมนู','คุณคือใคร','แกคือใคร','เจ้าคือใคร','ใช้ยังไง'],w:['how','ยังไง'],
  en:'I\'m a scripted guide, not AI. I can check a claim, find out why an account blew up, size a lot, estimate prop-challenge odds, and explain the risk ideas behind the calculators. I don\'t predict prices.',
  th:'ข้าเป็นไกด์ตามสคริปต์ ไม่ใช่ AI ข้าเช็กผลงานที่อ้าง หาสาเหตุพอร์ตแตก คำนวณขนาดล็อต ประเมินโอกาสผ่าน prop challenge และอธิบายเรื่องความเสี่ยงที่อยู่เบื้องหลังเครื่องคำนวณได้ แต่ไม่ทายราคา',
  c:['main']},
 {id:'wipe',tel:1,k:['หมดตัว','เสียหมดตัว','เงินหมด','ขาดทุนหมด','เจ๊ง','หมดเนื้อหมดตัว','ในคืนเดียว','ซ้ำรอย','อยากระบาย','ไม่มีใครให้ระบาย','lost everything','lost all my money','lost all my savings','all my savings','lost it all'],w:['ระบาย','savings'],
  en:'Losing this much, feeling awful is normal. Before we look at numbers: how are you doing?\nIf you want to talk to a person, the mental health hotline 1323 is free and open 24 hours.',
  th:'เสียหนักขนาดนี้ รู้สึกแย่ก็ไม่แปลกเลย ก่อนจะดูตัวเลข ข้าขอถามก่อน ตอนนี้เจ้าเป็นยังไงบ้าง\nถ้าอยากคุยกับคน โทรสายด่วนสุขภาพจิต 1323 ได้ฟรี 24 ชั่วโมง',
  c:['f:blow','card:stress','card:debt','card:pause']},
 {id:'wd',k:['ถอนเงินไม่ได้','ถอนไม่ได้','ถอนไม่ออก','เงินไม่เข้า','รอถอน','ถอนช้า','ถอนเงินช้า','cant withdraw','cannot withdraw','withdrawal pending','withdrawal delayed','withdrawal blocked','withdrawal rejected','withdraw my money'],w:['withdraw','withdrawal','ถอน'],
  en:'There are a few kinds of \'can\'t withdraw\'. Did they tell you to pay, deposit more or trade more before you can withdraw?',
  th:'ถอนเงินไม่ได้มีหลายแบบ เขาบอกให้เจ้าจ่ายเงิน ฝากเพิ่ม หรือเทรดเพิ่มก่อนถึงจะถอนได้ใช่ไหม',
  c:[{id:'card:scammed',en:'They want money or more trading first',th:'เขาให้จ่ายหรือเทรดเพิ่มก่อน'},'card:wdslow','card:freeze']},
 {id:'wdslow',k:['ถอนนาน','รอนาน','pending withdrawal','withdrawal is slow','still pending'],w:[],
  en:'If it\'s only slow: check your identity check (KYC) is complete and you withdraw the same way you deposited. Write to the broker, keep evidence, and don\'t deposit more while you wait.',
  th:'ถ้าแค่รอนาน ลองเช็กว่ายืนยันตัวตน (KYC) ครบหรือยัง และถอนกลับช่องทางเดียวกับที่ฝากหรือเปล่า ติดต่อโบรกเป็นข้อความ เก็บหลักฐานไว้ และอย่าฝากเงินเพิ่มระหว่างรอ',
  c:['card:scammed','card:broker']},
 {id:'recov',tel:1,k:['ตามเงินคืน','ช่วยเอาเงินคืน','เอาเงินคืนให้','กู้เงินคืน','ทวงเงินคืน','ค่าดำเนินการ','ตำรวจไซเบอร์ทักมา','ทนายทักมา','recover my money','fund recovery','recovery service','recovery company','get my money back','lawyer can get'],w:['คืน','recover'],
  en:'Anyone who asks for a fee to get your money back is almost always a second scam. Police, 1441 and government agencies never charge. Don\'t transfer anything more; call 1441 yourself.',
  th:'ใครที่ขอค่าธรรมเนียมเพื่อตามเงินคืนให้ เกือบทุกครั้งคือมิจฉาชีพรอบสอง ตำรวจ 1441 และหน่วยงานรัฐไม่เคยเก็บเงินค่าตามเงินคืน อย่าโอนอะไรเพิ่ม โทร 1441 เองโดยตรง',
  c:['card:scammed','menu']},
 {id:'legal',k:['ผิดกฎหมาย','ถูกกฎหมาย','ใบอนุญาต','ธปท','แบงก์ชาติ','แบงค์ชาติ','โดนจับ','ติดคุก','is forex legal','forex legal','illegal','legal in thailand','licensed in thailand'],w:['legal','กฎหมาย'],
  en:'The Bank of Thailand has never licensed a forex trading platform for the public. Providers, payment middlemen and recruiters may be breaking the law. If something goes wrong, Thai law gives you almost no protection.\nA foreign licence (FCA, CySEC, ASIC) doesn\'t mean licensed in Thailand. For legal gold trading in Thailand there is TFEX, through SEC-licensed brokers.',
  th:'ธปท. ไม่เคยออกใบอนุญาตให้แพลตฟอร์มเทรด Forex เก็งกำไรสำหรับคนทั่วไปในไทย ผู้ให้บริการ ตัวกลางรับโอนเงิน และคนชักชวน อาจผิดกฎหมาย ถ้ามีปัญหา กฎหมายไทยแทบไม่คุ้มครองเจ้า\nใบอนุญาตจากต่างประเทศ เช่น FCA, CySEC หรือ ASIC ไม่ได้แปลว่าได้รับอนุญาตในไทย ถ้าอยากเทรดทองแบบถูกกฎหมายในไทย มี TFEX ผ่านโบรกที่ ก.ล.ต. อนุญาต',
  c:['card:broker','card:tax','card:freeze']},
 {id:'tax',k:['ภาษี','ยื่นภาษี','เสียภาษี','สรรพากร','ภงด','tax','taxes','pay tax','revenue department'],w:[],
  en:'Since 2024, foreign income brought into Thailand is taxable. How forex profit is classed, and whether losses count, I couldn\'t find an official answer: ask the Revenue Department or an accountant.\nIf a broker tells you to pay tax before a withdrawal, it\'s a scam.',
  th:'ตั้งแต่ปี 2567 เงินได้จากต่างประเทศที่นำเข้าไทยต้องนำมาคำนวณภาษี แต่กำไรจาก forex จัดเป็นเงินได้ประเภทไหน และหักขาดทุนได้ไหม ข้ายังหาคำตอบทางการไม่เจอ ถามกรมสรรพากรหรือนักบัญชีจะชัวร์กว่า\nถ้าโบรกบอกให้จ่ายภาษีก่อนถอน นั่นคือมิจฉาชีพ',
  c:['card:scammed','card:legal']},
 {id:'freeze',tel:1,k:['อายัด','โดนอายัด','บัญชีถูกระงับ','โดนระงับ','ระงับบัญชี','บัญชีม้า','ปปง','ยึดทรัพย์','เงินหมุนในบัญชี','account frozen','bank froze','frozen account','account is frozen','mule account','amlo'],w:['frozen','freeze','ระงับ'],
  en:'Since 2025, banks can freeze accounts on a suspicious money trail. If you think it\'s a mistake, contact your bank and call 1441. Never rent or lend your account to anyone.',
  th:'ตั้งแต่ปี 2568 ธนาคารระงับบัญชีที่อยู่ในเส้นทางเงินต้องสงสัยได้ ถ้าเจ้าคิดว่าโดนผิดตัว ติดต่อธนาคารและโทร 1441 และอย่าให้ใครเช่าหรือยืมบัญชีเด็ดขาด',
  c:['card:legal','card:wd']},
 {id:'lock',k:['เปิดไม้ค้ำ','ไม้ค้ำ','ค้ำไว้','ล็อคออเดอร์','ล็อกออเดอร์','ล็อคไม้','ล็อกไม้','ฮาร์ดล็อค','ปลดล็อคออเดอร์','hedge','hedging','lock my trade','locked my trade','locked position'],w:['ค้ำ','lock'],
  en:'Locking doesn\'t stop the loss, it freezes it. Meanwhile you pay swap on both sides and margin stays tied up. You still have to close one side later, at a moment you can\'t choose.',
  th:'การล็อคไม่ได้หยุดขาดทุน มันแค่แช่แข็งไว้ ระหว่างนั้นเจ้าเสียค่า swap สองฝั่ง มาร์จิ้นก็ถูกกันไว้ สุดท้ายเจ้ายังต้องเลือกปิดฝั่งใดฝั่งหนึ่งอยู่ดี ในจังหวะที่เจ้าเลือกไม่ได้',
  c:['card:stuck','card:mart']},
 {id:'bargold',k:['ซื้อทองแท่ง','ทองแท่งเก็บ','ทองแท่ง','ทองรูปพรรณ','ซื้อทองเก็บ','ทองไทย','ทองจริง','physical gold','gold bar','gold bars'],w:[],
  en:'Bar gold has no leverage, no stop-out and no swap, so you can hold through a fall. XAUUSD is leveraged: the same fall can close you out.',
  th:'ทองแท่งไม่มีเลเวอเรจ ไม่มีโดนตัดพอร์ต ไม่มีค่า swap ถือผ่านช่วงราคาลงได้ แต่ทองออนไลน์ (XAUUSD) มีเลเวอเรจ ราคาลงเท่ากันก็อาจโดนตัดพอร์ตได้',
  c:['card:lev','f:size']},
 {id:'cent',k:['บัญชีเซ็นต์','เซ็นต์','cent account','ทุนน้อย','ทุนพันเดียว','ทุนหลักร้อย','small account','100 dollar account'],w:['ทุน'],
  en:'A cent account only changes how the balance looks ($10 shows as 1,000). What counts is % risk per trade. On $100, even 0.01 lot of gold gains or loses about $1 for every $1 move.',
  th:'บัญชีเซ็นต์แค่เปลี่ยนวิธีแสดงยอด (10 ดอลลาร์โชว์เป็น 1,000) ที่สำคัญคือเสี่ยงกี่ % ต่อไม้ พอร์ต 100 ดอลลาร์ เปิดทองแค่ 0.01 ล็อต ราคาขยับ 1 ดอลลาร์ ก็เสียหรือได้ประมาณ 1 ดอลลาร์แล้ว',
  c:['f:size','card:fast']},
 {id:'mcall',k:['โดนคอล','โดนมาร์จิ้นคอล','ต้องเติมเงิน','เติมเงินไหม','เติมเงินเข้าพอร์ต','เติมมาร์จิ้น','top up','add funds','add more money'],w:['เติม'],
  en:'A margin call asks for money to keep a losing trade alive. Topping up raises what you can lose on the same idea. Decide your exit first.',
  th:'มาร์จิ้นคอลคือการขอเงินเพิ่มเพื่อให้ไม้ที่ขาดทุนอยู่ต่อ เติมเงินเข้าไปเท่ากับเพิ่มเงินที่อาจเสียกับไอเดียเดิม ตัดสินใจจุดออกก่อน แล้วค่อยคิดเรื่องเติม',
  c:['card:stuck','card:debt']},
 {id:'neg',k:['ยอดติดลบ','เงินติดลบ','บัญชีติดลบ','จ่ายคืนโบรก','ต้องจ่ายคืน','ติดลบต้องจ่าย','negative balance','owe the broker','owe my broker'],w:[],
  en:'It depends on whether your broker has negative balance protection. Check the client agreement, and don\'t deposit to clear a negative balance until you\'ve read it.',
  th:'ขึ้นกับว่าโบรกของเจ้ามีระบบป้องกันยอดติดลบ (negative balance protection) หรือเปล่า ลองอ่านในสัญญาลูกค้า และอย่าเพิ่งฝากเงินเพื่อล้างยอดติดลบจนกว่าจะอ่านข้อนั้น',
  c:['card:broker','card:debt']},
 {id:'course',k:['คอร์ส','คอร์สเทรด','สัมมนา','โค้ชเทรด','โค้ช','เรียนเทรดคุ้มไหม','trading course','course','mentor','mentorship','coach'],w:[],
  en:'A course can teach words, not an edge. Anyone who asks for your login or money to trade for you fits the scam shape, however good the course was.',
  th:'คอร์สสอนศัพท์ได้ แต่ขาย edge ให้ไม่ได้ ใครขอรหัสบัญชีหรือขอเงินไปเทรดให้ เข้าข่ายมิจฉาชีพ ต่อให้คอร์สดีแค่ไหนก็ตาม',
  c:['card:scam','card:proof']},
 {id:'online',k:['ชวนเทรด','ชวนลงทุน','ชวนเล่น','ทักมาชวน','ทองคำดิจิทัล','แอปพิเศษ','เพื่อนในเน็ต','คนในtiktok','คนในเฟซ','met online','dating app','met someone online','invited me to trade'],w:['tiktok','ทัก'],
  en:'Someone you just met online suggesting a trading app is a common opening move of Thai scams.',
  th:'คนที่เพิ่งรู้จักทางออนไลน์ แล้วชวนลงแอปเทรด คือท่าเปิดของมิจฉาชีพที่เจอบ่อยในไทย',
  c:['card:scam','card:scammed']},
 {id:'hacked',tel:1,k:['แฮ็ก','แฮก','แฮค','โดนแฮ็ก','ถูกแฮ็ก','เข้าบัญชีไม่ได้','มีคนถอนเงิน','hacked','got hacked','someone logged in'],w:[],
  en:'Change passwords, turn on two-step login and tell the broker in writing. If money went to a Thai bank account, call 1441 at once.',
  th:'เปลี่ยนรหัสผ่าน เปิด 2FA และแจ้งโบรกเป็นลายลักษณ์อักษร ถ้าเงินถูกโอนเข้าบัญชีในไทย โทร 1441 ทันที',
  c:['card:scammed','menu']},
 {id:'fulltime',k:['ลาออก','ลาออกมาเทรด','เทรดเต็มเวลา','ฟูลไทม์','เลี้ยงชีพ','full time','full-time','quit my job','live off trading'],w:[],
  en:'Keep your job until 6–12 months of real results cover your costs, even through the worst losing stretch.',
  th:'เก็บงานประจำไว้ก่อน จนกว่าผลเทรดจริง 6–12 เดือนจะพอจ่ายค่าใช้จ่าย แม้ในช่วงที่ขาดทุนหนักที่สุด',
  c:['card:dd','card:ft']},
 {id:'news',k:['ข่าวแรง','นอนฟาร์ม','nfp','non farm','cpi','fomc','ข่าวเฟด','ประกาศข่าว','trade the news','news trading'],w:['ข่าว','news'],
  en:'Around big news, spreads widen and stops can fill further away. That\'s about costs and lot size, not guessing direction.',
  th:'ช่วงข่าวแรง สเปรดกว้างขึ้น และ SL อาจโดนเก็บไกลกว่าที่ตั้งไว้ นี่คือเรื่องต้นทุนกับขนาดล็อต ไม่ใช่เรื่องเดาทิศทาง',
  c:['card:cost','f:size']},
 {id:'chase',k:['ได้ทุนคืน','เอาทุนคืน','เอาเงินคืน','ถอนทุนคืน','เทรดต่อจะได้คืน','เติมเงินใหม่','win it back','get it back','recover my losses','make it back'],w:[],
  en:'A 50% loss needs a 100% gain just to get back to even. Trades made to win it back are where accounts die: stop for a few days first.',
  th:'ขาดทุน 50% ต้องกำไร 100% ถึงจะกลับมาเท่าทุน ไม้เอาคืนคือที่ที่พอร์ตตาย พักสักสองสามวันก่อน',
  c:['card:pause','f:size']},
 {id:'who',k:['who made','creator','contact','ใครทำ','ผู้สร้าง','ติดต่อ','คนทำ'],w:['maker','dev'],
  en:'Jarn Neow is a free, independent project. The maker reads every message sent from the feedback form.',
  th:'จารย์เหนียวเป็นโปรเจกต์อิสระ ใช้ฟรี คนทำอ่านทุกข้อความที่ส่งมาจากฟอร์มติชม',
  c:['a:fb','menu']},
];

/* actions and flows the text can trigger directly */
const INTENTS=[
 {id:'f:claim',k:['too good','legit','real or fake','is it real','suspicious','fake','claims','claim','เชื่อได้ไหม','จริงไหม','จริงเหรอ','น่าสงสัย','เวอร์','ดูดีเกิน','อ้างว่า','โม้','ของจริงไหม'],w:['someone','guru','กูรู','เขา','percent']},
 {id:'f:blow',k:['พอร์ตระเบิด','พอร์ตบึ้ม','killed me','got killed','rekt','wrecked','พอร์ตตาย','โดนลากไส้','บัญชีแตก','blew','blown','blow up','blew up','liquidat','margin call','wiped','stop out','stopped out','lost my account','พอร์ตแตก','ล้างพอร์ต','โดนล้าง','หมดพอร์ต','สต็อปเอาท์','สตอปเอาท์','มาร์จิ้นคอล'],w:['lost','loss','why','ขาดทุน','ทำไม','แตก']},
 {id:'f:size',k:['lot size','what lot','how many lots','position size','how big','ออกไม้เท่าไหร่','ขนาดล็อต','ขนาดไม้','กี่ล็อต','ล็อตเท่าไหร่','ลอตเท่าไหร่','ออกกี่ล็อต','ไม้ละกี่'],w:['lot','lots','ล็อต','ลอต','size']},
 {id:'f:prop',k:['prop firm','propfirm','prop challenge','challenge','ftmo','funded','pass the','พร็อพ','พร๊อพ','ชาเลนจ์','ชาเลน','ฟันด์','สอบผ่าน','prop'],w:['pass','ผ่าน','payout']},
 {id:'a:ready',k:['ready for real','real money','ready to trade','พร้อมเทรด','เงินจริง','เริ่มเทรด','พร้อมหรือยัง'],w:['ready','พร้อม']},
 {id:'a:calc',k:['calculator','simulator','simulate','open calc','เครื่องคำนวณ','เครื่องคิด','จำลอง','คำนวณ'],w:['calc']},
 {id:'a:x',k:['expert mode','expert','dashboard','monte carlo','myfxbook','csv','โหมดโปร','มอนติคาร์โล','มอนติ'],w:['pro']},
 {id:'a:fb',k:['feedback','bug','report a problem','suggestion','ติชม','แจ้งปัญหา','บั๊ก','เสนอแนะ'],w:[]},
 {id:'a:app',k:['open app','full app','the app','lessons','เปิดแอป','แอปเต็ม','บทเรียน'],w:['app','แอป']},
 {id:'sig',k:['buy or sell','should i buy','should i sell','buy now','sell now','entry point','where to enter','take profit','signal','signals','will gold go','will it go up','will it go down','price prediction','forecast','ซื้อหรือขาย','ควรซื้อ','ควรขาย','ซื้อดีไหม','ขายดีไหม','เข้าตอนไหน','เข้าไม้ตรงไหน','จุดเข้า','เป้าราคา','สัญญาณ','ทองจะขึ้น','ทองจะลง','ทองขึ้นไหม','ทองลงไหม','จะขึ้นไหม','จะลงไหม','ขึ้นหรือลง','แนะนำคู่เงิน','ตั้ง tp','ตั้งtp','long or short'],w:['ซื้อ','ขาย','tp','entry','buy','sell']},
 {id:'greet',k:['hello','hi','hey','yo','สวัสดี','หวัดดี','ดีจ้า','ดีครับ','ดีค่ะ','ทักทาย'],w:[]},
 {id:'thanks',k:['thanks','thank you','thx','ty','ขอบคุณ','ขอบคุง','ขอบใจ','แต๊งกิ้ว','แต๊ง'],w:[]},
 {id:'lang:th',k:['ภาษาไทย','thai please','speak thai','in thai'],w:[]},
 {id:'lang:en',k:['english please','in english','speak english','ภาษาอังกฤษ','อังกฤษ'],w:[]},
];
const ALL=INTENTS.concat(CARDS.map(c=>({id:'card:'+c.id,k:c.k,w:c.w})));

/* ================= cleaning and scoring ================= */
const TH_DIG='๐๑๒๓๔๕๖๗๘๙';
/* Thai Kedmanee keys -> the Latin key in the same place, for text typed with the wrong layout on ("หส" -> "sl") */
const KED={'ๅ':'1','/':'2','-':'3','ภ':'4','ถ':'5','ุ':'6','ึ':'7','ค':'8','ต':'9','จ':'0','ข':'-','ช':'=','ๆ':'q','ไ':'w','ำ':'e','พ':'r','ะ':'t','ั':'y','ี':'u','ร':'i','น':'o','ย':'p','บ':'[','ล':']','ฟ':'a','ห':'s','ก':'d','ด':'f','เ':'g','้':'h','่':'j','า':'k','ส':'l','ว':';','ง':"'",'ผ':'z','ป':'x','แ':'c','อ':'v','ิ':'b','ื':'n','ท':'m','ม':',','ใ':'.','ฝ':'/'};
/* Thai number words: "สองหมื่น" 20000, "1.5แสน" 150000, "หมื่นห้า" 15000, "ครึ่งล้าน" 500000, "ร้อยละ 2" 2%.
   A word only counts as a number when it has a unit (สิบ to ล้าน) and stands as a number: "แสนดี" (so kind) and "พันธ์" stay words. */
const TDW={'หนึ่ง':1,'เอ็ด':1,'สอง':2,'ยี่':2,'สาม':3,'สี่':4,'ห้า':5,'หก':6,'เจ็ด':7,'แปด':8,'เก้า':9},TUW={'สิบ':10,'ร้อย':100,'พัน':1e3,'หมื่น':1e4,'แสน':1e5,'ล้าน':1e6};
const NUMTOK=/^(?:\d+(?:\.\d+)?|หนึ่ง|เอ็ด|สอง|ยี่|สาม|สี่|ห้า(?!ม)|หก|เจ็ด|แปด|เก้า(?!อี้)|ครึ่ง|สิบ|ร้อย(?!ละ)|พัน(?![ธท])|หมื่น|แสน|ล้าน(?!นา))/;
function thaiNums(s){
  s=s.replace(/ร้อยละ\s*(\d+(?:\.\d+)?)/g,'$1%');
  if(!/สิบ|ร้อย|พัน|หมื่น|แสน|ล้าน/.test(s))return s;
  let out='',i=0;
  while(i<s.length){
    const prev=s[i-1]||' ';
    if(/[\d.]/.test(prev)&&/\d/.test(s[i])){out+=s[i++];continue;}
    const run=[];let j=i;
    while(j<s.length){let k=j;if(run.length===1&&/^\d/.test(run[0])){const sp=s.slice(j).match(/^\s+/);if(sp)k+=sp[0].length;}
      const m=s.slice(k).match(NUMTOK);if(!m||(run.length&&/^\d/.test(m[0])))break;run.push(m[0]);j=k+m[0].length;}
    const hasU=run.some(t=>TUW[t]);
    if(hasU){const lead=run[0],lone=run.length===1||(!TDW[lead]&&lead!=='ครึ่ง'&&!/^\d/.test(lead)&&!run.slice(1).some(t=>TDW[t]||t==='ครึ่ง'));
      const okEnd=j>=s.length||/^(?:[\s\d$%]|บาท|ดอล|เหรียญ|usd|ไม้|ล็อต|ลอต|จุด|ปี|ครั้ง|วัน|คน)/.test(s.slice(j)),okStart=/[\s\d]/.test(prev)||i===0||/(ทุน|มี|เงิน|พอร์ต|เสีย|หาย|ได้|ขาดทุน|กำไร|ประมาณ|เกือบ)$/.test(s.slice(0,i));
      if(!lone||(okEnd&&okStart)){
        let total=0,cur=null,last=0;
        for(const t of run){if(/^\d/.test(t))cur=parseFloat(t);else if(TDW[t])cur=TDW[t];else if(t==='ครึ่ง'){if(last&&cur===null)total+=0.5*last;else cur=0.5;}
          else{const u=TUW[t];if(u===1e6)total=(total+(cur===null?1:cur))*u;else total+=(cur===null?1:cur)*u;cur=null;last=u;}}
        if(cur!==null)total+=last?cur*last/10:cur;
        out+=' '+(+total.toFixed(4))+' ';i=j;continue;}}
    out+=s[i++];}
  return out;}
function clean(s){
  s=String(s||'').normalize('NFC').toLowerCase();
  s=s.replace(/[๐-๙]/g,d=>String(TH_DIG.indexOf(d)));
  s=thaiNums(s);
  s=s.replace(/(\d),(\d{3})\b/g,'$1$2');
  s=s.replace(/(\d+(?:\.\d+)?)\s*k\b/g,(m,a)=>String(parseFloat(a)*1000));
  s=s.replace(/([a-z])-([a-z])/g,'$1 $2');s=s.replace(/[“”"'`’]/g,'').replace(/[!?.,;]+(\s|$)/g,' ').replace(/\s+/g,' ').trim();
  /* polite particles add nothing to the meaning */
  s=s.replace(/(ครับ|คับ|ค่ะ|คะ|ค่า|จ้า|จ้ะ|นะคะ|นะครับ)(?=\s|$)/g,'').trim();
  return s;}
const laughOnly=s=>/^(5{3,}|(ha){2,}h?|lol|lmao|ฮ่า+|ฮา+|อิอิ+|ถถถ+|kkk+)$/.test(s.replace(/\s/g,''));
const isThai=s=>/[฀-๿]/.test(s);
/* ================= small talk =================
   Greetings, "how are you", goodbyes, "ok", "are you a bot", a laugh: answered in a line, and inside a check the question
   comes back so nothing is lost. A message that is small talk plus a real question ("hi, I blew my account") goes on without the small talk. */
const EW=a=>new RegExp('(?:^|\\s)(?:'+a+')(?=\\s|$)','g');
const TALK=[
 ['gm',EW("(?:good|gud|gd) ?mornin[g]?|morning|mornin|gm|g ?morning")],['ga',EW('(?:good|gud|gd) ?afternoon|afternoon')],['ge',EW('(?:good|gud|gd) ?evening|evening')],
 ['gn',EW('(?:good|gud|gd) ?night|goodnight|gn|nite|night night|sweet dreams')],['gn',/ฝันดี|ราตรีสวัสดิ์|นอนก่อน|ไปนอน/g],['gm',/อรุณสวัสดิ์|สวัสดีตอนเช้า/g],
 ['how',EW("how (?:are|r|re|ar) (?:you|u|ya|yu|yall)(?: doing| doin)?|hows? (?:it|life|things|your day|ur day) ?(?:going|goin)?|how (?:is|s) (?:it|your day) ?(?:going)?|how (?:you|u|ya) (?:doing|doin)|how have you been|whats? ?up|wassup|wazzup|sup|you (?:good|ok|okay|alright)|r u (?:ok|good)")],
 ['how',/สบายดี(ไหม|มั้ย|ป่าว|รึเปล่า|หรือเปล่า|ไม๊|มะ)?|เป็น(ไง|ยังไง)(บ้าง)?|ว่าไง(บ้าง)?|ไหวไหม|โอเคไหม/g],
 ['eat',/กินข้าว(ยัง|รึยัง|หรือยัง|ไหม|ยางง*)|have you eaten|eaten yet|had (?:lunch|dinner|breakfast)/g],
 ['bye',EW('bye|bye bye|byee+|goodbye|good bye|see (?:you|ya|u)(?: later| tomorrow)?|cya|later|ttyl|im off|gotta go|g2g')],['bye',/(?<!ส)บาย|ลาก่อน|ไปละ|ไปก่อน(นะ)?|แล้วเจอกัน|ไว้คุยกันใหม่/g],
 ['bot',EW('are (?:you|u) (?:a |an )?(?:bot|ai|robot|human|real|person|real person|chatgpt|gpt|machine)|is this (?:a )?(?:bot|ai|real person)|bot or human|human or bot|you a bot')],
 ['bot',/(เป็น|คือ)(บอท|ai|โรบอท|หุ่นยนต์|คนจริง|คน)(ไหม|มั้ย|หรือเปล่า|รึเปล่า|เหรอ|ป่าว)|บอทหรือคน|คนหรือบอท|คนจริงไหม/g],
 ['nice',EW('love (?:you|u|ya|this|it)|ily|you(?:re| are) (?:great|cool|awesome|smart|the best|amazing|nice|helpful)|good bot|great bot|nice bot|ur (?:great|the best)')],
 ['nice',/รัก(เจ้า|คุณ|นะ)|ชอบ(เจ้า|คุณ|มาก)|เก่ง(มาก)?|น่ารัก|เจ๋ง|สุดยอด/g],
 ['rude',EW('useless|stupid|dumb|idiot|sucks?|trash|garbage|bad bot|you(?:re| are) bad|wtf|shut up')],['rude',/โง่|ห่วย|ไร้สาระ|ไม่ได้เรื่อง|กาก|ไม่ฉลาด|ไม่เข้าใจอะไรเลย/g],
 ['joke',EW('(?:tell me |say )?a joke|joke|make me laugh|something funny')],['joke',/เล่ามุก|มุกตลก|ขำๆ|ตลกหน่อย/g],
 ['hi',EW("hi+|hello+|hey+|hiya|heya|yo|howdy|hallo|helo|gday|greetings|hi there|hello there")],['hi',/สวัสดี|หวัดดี|ดีจ้า|ดีครับ|ดีค่ะ|ทักทาย|ฮัลโหล|ฮาโหล|ดีคับ/g],
 ['ok',EW('ok+|okay|okie|k+|cool|nice|great|got it|i see|alright|aight|sure|fine|noted|understood|makes sense|perfect|good|yep|yup')],['ok',/^เค+$|โอเค|เข้าใจแล้ว|อ๋อ+|อืม+|ได้เลย|รับทราบ/g],
 ['ty',EW('thanks|thank you|thank u|thx|ty|tysm|cheers')],['ty',/ขอบคุณ|ขอบใจ|แต๊ง(กิ้ว)?|ขอบคุง/g],
];
/* what is left once the small talk and the filler words are taken out */
const FILL=EW("to ?day|tonight|there|mate|bro|sis|dude|man|guys|my friend|friend|jarn|neow|jarn neow|shaman|bot|again|too|and|so|then|well|oh|ah|um|uh|please|pls|very|much|lol|i|me|you|u|are|r|is|its|it|this|really|so|just|im|youre|ur|a|an|the|such|totally");
const FILL_TH=/วันนี้|เจ้า|ท่าน|จารย์|เหนียว|อาจารย์|หมอผี|ด้วย|บ้าง|นะ|จ้ะ|จ๊ะ|เลย|หน่อย|ขอบคุณ|ขอบใจ|ล่ะ|มั้ย|ไหม/g;
function talkOf(s){const kinds=new Set();let rest=' '+s+' ';
  for(const [k,re] of TALK){re.lastIndex=0;const t=rest.replace(re,' ');if(t!==rest){kinds.add(k);rest=t;}}
  if(!kinds.size)return null;
  rest=rest.replace(FILL,' ').replace(FILL,' ').replace(/[^a-z0-9฀-๿%:.]+/g,' ').trim();
  /* "rest" is what goes on to be understood; "left" decides whether anything was said besides small talk */
  const left=rest.replace(FILL_TH,'').replace(/[^a-z0-9฀-๿%]+/g,'').trim();
  return{kinds,rest:left?rest:''};}
function smallTalk(kinds){
  const has=k=>kinds.has(k),out=[],inFlow=S.flow&&FLOWS[S.flow]&&FLOWS[S.flow].steps[S.step];
  const hi=has('gm')?'st_gm':has('ga')?'st_ga':has('ge')?'st_ge':has('hi')?'st_hi':null;
  if(has('gn'))out.push(L('st_gn'));else if(has('bye'))out.push((has('ty')?L('thanks')+' ':'')+L('st_bye'));
  else{
    if(hi&&!has('how'))out.push(L(hi)+(inFlow||kinds.size>1?'':' '+L('st_what')));
    if(has('how'))out.push((hi?L(hi)+' ':'')+L(inFlow?'st_how_f':'st_how'));
    if(has('eat'))out.push(L('st_eat'));
    if(has('bot'))out.push(L('st_bot'));
    if(has('nice'))out.push(L('st_nice'));
    if(has('rude'))out.push(L('st_rude'));
    if(has('joke'))out.push(L('st_joke'));
    if(has('laugh'))out.push(inFlow?'555':L('laugh'));
    if(has('ty'))out.push(L('thanks'));
    if(!out.length&&has('ok'))out.push(L(inFlow?'st_ok_f':'st_ok'));}
  return out;}
function talkReply(kinds){
  const st=S.flow&&FLOWS[S.flow]&&FLOWS[S.flow].steps[S.step];
  if(st){say(()=>smallTalk(kinds).map(P).concat([P(L('st_back')+' '+st.ask())]),()=>st.chips().concat([C('m_menu','menu')]));return;}
  const rude=kinds.has('rude');
  say(()=>smallTalk(kinds).map(P),()=>rude?[C('m_fb','a:fb',{main:1}),C('m_menu','menu')]:MAIN());}
const words=s=>s.split(/[^a-z0-9%:.฀-๿]+/).filter(Boolean);
/* ---- typo tolerance ----
   English: about 80% of misspellings are one edit away (a letter missing, added, wrong or two swapped), so a keyword
   of 4+ letters may be one such edit off and one of 8+ letters two. Thai: the usual slips in chat are stretched letters
   ("แตกกกก") and missing or wrong tone marks ("ลางพอร์ต", "ล๊อต"), plus letters that sound the same ("เลเวอเรท"/"เลเวอเรจ").
   So Thai is compared on a "skeleton" with tone marks gone, sound-alike letters merged and repeats collapsed. */
function ed(a,b,max){/* Damerau (optimal string alignment) distance, gives up past max */
  const la=a.length,lb=b.length;if(Math.abs(la-lb)>max)return max+1;if(a===b)return 0;
  let p2=null,p1=Array.from({length:lb+1},(_,j)=>j);
  for(let i=1;i<=la;i++){const c=[i];let lo=i;
    for(let j=1;j<=lb;j++){let v=Math.min(p1[j]+1,c[j-1]+1,p1[j-1]+(a[i-1]===b[j-1]?0:1));
      if(p2&&i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1])v=Math.min(v,p2[j-2]+1);c[j]=v;if(v<lo)lo=v;}
    if(lo>max)return max+1;p2=p1;p1=c;}
  return p1[lb];}
const lev1=(a,b)=>ed(a,b,1)<=1;
const allow=k=>k.length>=8?2:k.length>=4?1:0;
/* real words that sit one letter from a keyword never count as its typo ("thinks" is not "thanks", "make" is not "fake") */
const REAL=new Set(['thinks','think','make','makes','take','takes','wake','lake','bake','mate','late','rate','lots','site','sale','life','like','line','fine','mine']);
const TH_SAME=[[/[่้๊๋์็ํ]/g,''],[/[ฎฏฑฒดตถทธจ]/g,'ด'],[/[ชซศษส]/g,'ส'],[/[ณน]/g,'น'],[/[ลฬร]/g,'ร'],[/[ขฃคฅฆ]/g,'ค'],[/[บปผพภ]/g,'บ'],[/[ฝฟ]/g,'ฟ'],[/[ญย]/g,'ย'],[/ฐ/g,'ด'],[/ๆ/g,''],[/ไหม|มั้?ย|ม้ะ|ป่?ะ|ป่าว|เปล่า/g,'ไม'],[/ไหร่|ไร/g,'ไร'],[/ใ/g,'ไ']];
function skel(t){t=t.replace(/[^฀-๿a-z0-9]/g,'').replace(/(.)\1+/g,'$1');for(const [re,to] of TH_SAME)t=t.replace(re,to);return t;}
const SKEL=new Map();const skelOf=k=>{let v=SKEL.get(k);if(v===undefined){v=skel(k);SKEL.set(k,v);}return v;};
function nearIn(hay,k,max){/* k appears in hay with at most max edits (for Thai, which has no spaces between words) */
  if(hay.includes(k))return true;if(!max)return false;const L=k.length,h=L>>1;
  /* one typo can only break one half, so one half must be there as typed */
  if(!hay.includes(k.slice(0,h))&&!hay.includes(k.slice(h)))return false;
  for(let i=0;i<=hay.length-L+max;i++)for(let d=-max;d<=max;d++){const n=L+d;if(n<1||i+n>hay.length)continue;if(ed(hay.substr(i,n),k,max)<=max)return true;}
  return false;}
function wordNear(w,kw){/* one English word against one keyword word: exact, a typo off, or a stem ("liquidat") with a typo */
  if(w===kw)return true;const m=allow(kw);if(!m||REAL.has(w))return false;if(kw.length<5&&w[0]!==kw[0])return false;
  if(ed(w,kw,m)<=m)return true;
  if(kw.length>=7&&w.length>kw.length)for(let n=kw.length-1;n<=kw.length+1;n++)if(ed(w.slice(0,n),kw,1)<=1)return true;
  return false;}
/* exact keyword hits count fully; typo hits only for strong keywords (fuzzy=true) */
function hit(s,ws,kw,fuzzy,sk,strict){
  if(isThai(kw)||/[^a-z0-9 ]/.test(kw)){if(s.includes(kw))return true;if(!fuzzy||!isThai(kw))return false;
    const k=skelOf(kw);if(k.length<3)return false;return nearIn(sk,k,strict||k.length<7?0:1);}
  if(kw.includes(' ')){if((' '+s+' ').includes(' '+kw+' ')||(kw.length>8&&s.includes(kw)))return true;if(!fuzzy)return false;
    const parts=kw.split(' ');/* each word of the phrase in a row, each allowed its own typo */
    for(let i=0;i+parts.length<=ws.length;i++)if(parts.every((p,j)=>p.length<4?ws[i+j]===p:wordNear(ws[i+j],p)))return true;
    /* or run together: "stoploss", "propfirm" */
    const glued=kw.replace(/ /g,'');for(const w of ws)if(w.length>=glued.length-1&&wordNear(w,glued))return true;
    return false;}
  for(const w of ws){if(w===kw)return true;if(kw.length>=4&&w.startsWith(kw)&&w.length-kw.length<=3)return true;if(fuzzy&&wordNear(w,kw))return true;}
  return false;}
let lastS=null,lastR=null;
function score(s){
  if(s===lastS)return lastR.slice();
  const ws=words(s),sk=isThai(s)?skel(s):'',out=[];
  for(const it of ALL){let sc=0,strong=0,exact=0,len=0;
    for(const k of it.k){if(hit(s,ws,k,false)){sc+=3;strong++;exact++;len+=k.length;}else if(hit(s,ws,k,true,sk,it.id==='sig')){sc+=3;strong++;len+=k.length;}}
    for(const k of it.w)if(hit(s,ws,k,false))sc+=1;
    if(sc)out.push({id:it.id,sc,strong,exact,len});}
  out.sort((a,b)=>b.sc-a.sc||b.exact-a.exact||b.len-a.len);
  /* when both match, the first of each pair wins: "lost everything" asks how the person is before any numbers,
     and "scammed, can't withdraw" goes straight to the scam steps instead of asking which kind of withdrawal problem */
  for(const [win,lose] of [['card:wipe','f:blow'],['card:scammed','card:wd']]){const wi=out.findIndex(o=>o.id===win),lo=out.find(o=>o.id===lose);
    if(wi>=0&&lo&&out[wi].strong){const w=out.splice(wi,1)[0];out.unshift(Object.assign({},w,{sc:Math.max(w.sc,lo.sc+2)}));}}
  lastS=s;lastR=out;return out.slice();}
/* the top match is clear when it beats the next one on score, on strong or exact words, or on a clearly longer match */
const clear=(a,b)=>!b||a.sc-b.sc>=2||a.strong>b.strong||a.exact>b.exact||a.len-b.len>=3;

/* numbers inside free text: "67% win rate over 40 trades", "ทุน 1000 ออก 0.5 ล็อต sl 30 จุด" */
function extract(s){
  const o={};let m;
  const WIN='(?:win\\s*rate|winrate|win|wins|วินเรท|วินเรต|ชนะ|อัตราชนะ)';
  if((m=s.match(new RegExp(WIN+'[^\\d%]{0,12}(\\d{1,3}(?:\\.\\d+)?)\\s*%?')))||(m=s.match(new RegExp('(\\d{1,3}(?:\\.\\d+)?)\\s*%\\s*'+WIN))))o.wr=+m[1];
  if((m=s.match(/(\d{1,5})\s*(?:trades?|orders?|deals?|ไม้|ออเดอร์|เทรด)/)))o.n=+m[1];
  if((m=s.match(/(?:balance|account|capital|(?<!ขาด)ทุน|พอร์ต|บัญชี|เงิน)\D{0,6}\$?\s*(\d+(?:\.\d+)?)/))||(m=s.match(/(?:^|\s)(?:i have|i got|ive got|have|got|มี)\s*\$?\s*(\d+(?:\.\d+)?)(?!\s*(?:%|trades?|lots?|pips?|years?|yrs?|ไม้|ล็อต|ลอต|จุด|ปี|ครั้ง|วัน|days?))/))||(m=s.match(/\$\s*(\d+(?:\.\d+)?)(?!\s*(?:stop|sl))/))||(m=s.match(/(\d+(?:\.\d+)?)\s*(?:usd|dollars?|bucks|ดอลล?่?า?ร์?|เหรียญ)/)))o.bal=+m[1];
  if((m=s.match(/(\d*\.?\d+)\s*(?:lots?|ล็อต|ลอต|ล๊อต)/))||(m=s.match(/(?:lot|ล็อต|ลอต)\s*(\d*\.?\d+)/)))o.lot=+m[1];
  if((m=s.match(/(?:sl|stop loss|stop|สต็อป|สตอป|ตัดขาดทุน)\D{0,8}(\d+(?:\.\d+)?)/))||(m=s.match(/(\d+(?:\.\d+)?)\s*(?:pips?|จุด)/)))o.stop=+m[1];
  if(/(?:no|without|ไม่(?:ได้)?(?:ตั้ง|ใส่|มี))\s*(?:sl|stop|สต็อป|สตอป)/.test(s))o.stop=0;
  if((m=s.match(/(?:rr|r:r|risk reward|risk:reward)\D{0,4}(?:1\s*[:/]\s*)?(\d+(?:\.\d+)?)/)))o.rr=+m[1];
  else if((m=s.match(/\b1\s*:\s*(\d+(?:\.\d+)?)\b/))&&!/leverage|เลเวอ/.test(s)&&+m[1]<=20)o.rr=+m[1];
  if((m=s.match(/(?:risk|เสี่ยง)\D{0,6}(\d+(?:\.\d+)?)\s*%/))||(m=s.match(/(\d+(?:\.\d+)?)\s*%\s*(?:risk|per trade|ต่อไม้|ความเสี่ยง)/)))o.risk=+m[1];
  if(/xau|gold|ทอง/.test(s))o.sym='XAUUSD';else{const sm=s.match(/\b(eurusd|gbpusd|usdjpy|audusd|nzdusd|usdchf|usdcad|gbpjpy|eurjpy)\b/);if(sm)o.sym=sm[1].toUpperCase();}
  return o;}
const firstNum=s=>{const m=clean(s).match(/-?\d+(?:\.\d+)?/);return m?parseFloat(m[0]):NaN;};

/* ================= maths (the same ideas as the calculators) ================= */
const SYM={XAUUSD:{v:100,day:50,g:1},EURUSD:{v:10,day:70},GBPUSD:{v:10,day:90},USDJPY:{v:1000/150,day:100},AUDUSD:{v:10,day:60},NZDUSD:{v:10,day:55},USDCHF:{v:12.5,day:60},USDCAD:{v:10/1.38,day:70},GBPJPY:{v:1000/150,day:150},EURJPY:{v:1000/150,day:110},OTHER:{v:10,day:80}};
const wil=(p,n)=>typeof window.wilson==='function'?window.wilson(p,n):(function(z){const d=1+z*z/n,c=p+z*z/(2*n),h=z*Math.sqrt(p*(1-p)/n+z*z/(4*n*n));return[Math.max(0,(c-h)/d),Math.min(1,(c+h)/d)];})(1.96);
function coinTail(n,k){/* chance of k or more wins in n fair coin flips */
  let lp=n*Math.log(0.5),acc=0;const lc=[0];for(let i=1;i<=n;i++)lc[i]=lc[i-1]+Math.log((n-i+1)/i);
  for(let i=Math.max(0,k);i<=n;i++)acc+=Math.exp(lc[i]+lp);return Math.min(1,acc);}
function streakP(k,n,q){/* chance of at least k losses in a row within n trades, loss chance q */
  if(k<=1)return 1-Math.pow(1-q,n);let dp=new Array(k).fill(0);dp[0]=1;
  for(let i=0;i<n;i++){const nx=new Array(k).fill(0),tot=dp.reduce((a,b)=>a+b,0);nx[0]=tot*(1-q);for(let j=1;j<k;j++)nx[j]=dp[j-1]*q;dp=nx;}
  return 1-dp.reduce((a,b)=>a+b,0);}
function rnd(seed){let s=seed|0;return()=>{s=s+0x6D2B79F5|0;let x=Math.imul(s^s>>>15,1|s);x=x+Math.imul(x^x>>>7,61|x)^x;return((x^x>>>14)>>>0)/4294967296;};}
function propPass(wr,rr,risk){/* phase one of a typical challenge, risk as % of the starting balance, three trades a day, 60 days */
  const R=rnd(4242),N=4000,p=wr/100;let pass=0;
  for(let i=0;i<N;i++){let b=0,ok=null;
    for(let d=0;d<60&&ok===null;d++){const s0=b;for(let t=0;t<3;t++){b+=R()<p?risk*rr:-risk;if(b<=-10||b<=s0-5){ok=false;break;}if(b>=8){ok=true;break;}}}
    if(ok)pass++;}
  return pass/N;}

/* ================= pictures (small, labelled, never colour alone) ================= */
function fig(svg,cap,rows){
  const tb=rows?`<details class="cx-num"><summary>${esc(L('sn'))}</summary><table>${rows.map(r=>`<tr><th scope="row">${esc(r[0])}</th><td>${esc(r[1])}</td></tr>`).join('')}</table></details>`:'';
  return`<figure class="cx-fig">${svg}<figcaption>${esc(cap)}</figcaption>${tb}</figure>`;}
function rangeSvg(wr,lo,hi,be){
  const x=v=>8+v*284,mk=be!==null&&be!==undefined?`<line x1="${x(be)}" y1="8" x2="${x(be)}" y2="40" class="cx-be"/><text x="${x(be)}" y="54" text-anchor="middle" class="cx-tx">${esc(LG()==='th'?'เท่าทุน':'break-even')}</text>`:'';
  return`<svg viewBox="0 0 300 60" aria-hidden="true" focusable="false"><line x1="8" y1="24" x2="292" y2="24" class="cx-ax"/>${[0,.25,.5,.75,1].map(v=>`<line x1="${x(v)}" y1="20" x2="${x(v)}" y2="28" class="cx-ax"/>`).join('')}<rect x="${x(lo)}" y="15" width="${Math.max(2,x(hi)-x(lo))}" height="18" rx="4" class="cx-rg"/><circle cx="${x(wr)}" cy="24" r="6" class="cx-dot"/>${mk}<text x="8" y="54" class="cx-tx">0%</text><text x="292" y="54" text-anchor="end" class="cx-tx">100%</text></svg>`;}
function gaugeSvg(rp){
  const mx=10,x=v=>8+Math.min(v,mx)/mx*284;
  return`<svg viewBox="0 0 300 52" aria-hidden="true" focusable="false"><rect x="8" y="12" width="${x(1)-8}" height="16" class="cx-z1"/><rect x="${x(1)}" y="12" width="${x(2)-x(1)}" height="16" class="cx-z2"/><rect x="${x(2)}" y="12" width="${292-x(2)}" height="16" class="cx-z3"/><path d="M${x(rp)} 8 l-6 -6 h12z" class="cx-dot"/><line x1="${x(rp)}" y1="8" x2="${x(rp)}" y2="32" class="cx-mk"/>${[0,1,2,5,10].map(v=>`<text x="${x(v)}" y="46" text-anchor="${v===0?'start':v===10?'end':'middle'}" class="cx-tx">${v}%${v===10?'+':''}</text>`).join('')}</svg>`;}
function splitSvg(a){
  const w=Math.round(a*284);
  return`<svg viewBox="0 0 300 36" aria-hidden="true" focusable="false"><rect x="8" y="6" width="284" height="22" rx="6" class="cx-z3"/>${w>0?`<rect x="8" y="6" width="${w}" height="22" rx="6" class="cx-z1"/>`:''}<line x1="${8+w}" y1="2" x2="${8+w}" y2="32" class="cx-mk"/></svg>`;}

/* ================= look ================= */
const CSS=`
#chat{font-family:var(--font);color:var(--ink)}
#chat[data-st=off],#chat .cx-bar,#chat[data-st=bar] .cx-panel{display:none}
#chat [hidden]{display:none!important}
#chat[data-st=full] .cx-panel{position:fixed;z-index:90;left:0;right:0;top:var(--vvt,0px);height:var(--vvh,100vh);height:var(--vvh,100dvh)}
#chat[data-st=side] .cx-lang,#chat[data-st=side] .cx-who p{display:none}
#chat[data-st=side] .cx-panel{position:fixed;z-index:65;top:0;right:0;bottom:0;width:380px;border-left:var(--bw) solid var(--line)}
.cx-panel{display:flex;flex-direction:column;background:var(--bg);background-image:radial-gradient(1px 1px at 12% 18%,#fff6 50%,transparent 51%),radial-gradient(1px 1px at 72% 8%,#fff5 50%,transparent 51%),radial-gradient(1.5px 1.5px at 38% 62%,#fff4 50%,transparent 51%);background-size:420px 420px}
html[data-mode=desk] .cx-panel{background-image:none}
.cx-panel{--gut:max(14px,calc((100% - 720px)/2))}
.cx-h{display:flex;align-items:center;gap:.5rem;padding:.5rem var(--gut);padding-top:max(.5rem,env(safe-area-inset-top));border-bottom:var(--bw) solid color-mix(in srgb,var(--onbg,var(--ink)) 18%,transparent);color:var(--onbg,var(--ink))}
.cx-h .cx-av{flex:none}
.cx-who{flex:1;min-width:0}
.cx-who h2{font-size:1.05rem;line-height:1.2;margin:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.cx-who p{margin:0;font-size:.78rem;line-height:1.3;color:var(--onbg2,var(--muted));white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.cx-lang{flex:none}.cx-lang button{height:2.4rem;padding:0 .6rem;color:var(--ink)}.cx-lang button[aria-pressed=true]{color:var(--card)}
.cx-ib{flex:none;width:44px;height:44px;display:grid;place-items:center;border-radius:50%;border:var(--bw) solid var(--line);background:var(--card);color:var(--ink);cursor:pointer;padding:0}
.cx-ib svg,.cx-send svg,.cx-bar svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:2.5;stroke-linecap:round;stroke-linejoin:round}
.cx-app{flex:none;min-height:44px;padding:.35rem .85rem;font-size:.92rem}
.cx-sc{position:relative;flex:1;min-height:0;overflow-y:auto;overscroll-behavior:contain;padding:.8rem var(--gut) .4rem;scroll-padding-bottom:1rem}
.cx-m{width:fit-content;max-width:min(86%,560px);padding:.65rem .9rem;margin:.4rem 0;border-radius:18px;border:var(--bw) solid var(--line);line-height:1.5;overflow-wrap:break-word}
.cx-m:lang(th){line-height:1.7}
.cx-m a{color:inherit;font-weight:700;text-decoration:underline;text-underline-offset:2px}.cx-m p{margin:0}.cx-m p+p,.cx-m p+figure{margin-top:.45rem}
.cx-bot{background:var(--card);color:var(--ink);border-bottom-left-radius:6px}
.cx-me{margin-left:auto;background:var(--accent);color:var(--accent-ink);border-bottom-right-radius:6px}
html[data-mode=desk] .cx-m{border-radius:4px}
.cx-in-a{animation:cxin .28s cubic-bezier(.22,1,.36,1)}
@keyframes cxin{from{opacity:0;transform:translateY(8px)}}
.cx-typ{display:flex;gap:5px;align-items:center;min-height:2.6rem}
.cx-typ span{width:8px;height:8px;border-radius:50%;background:var(--muted);animation:cxdot 1s infinite ease-in-out}
.cx-typ span:nth-child(2){animation-delay:.15s}.cx-typ span:nth-child(3){animation-delay:.3s}
@keyframes cxdot{0%,80%,100%{opacity:.3;transform:none}40%{opacity:1;transform:translateY(-3px)}}
html.noanim #chat *{animation:none!important;transition:none!important}
@media (prefers-reduced-motion:reduce){#chat *{animation:none!important;transition:none!important}}
.cx-fig{margin:.5rem 0 0}
.cx-fig svg{display:block;width:100%;height:auto;max-height:84px}
.cx-fig figcaption{font-size:.84rem;color:var(--muted);margin-top:.25rem}
.cx-ax{stroke:var(--muted);stroke-width:1.5}.cx-rg{fill:var(--accent);opacity:.35}.cx-dot{fill:var(--accent)}
.cx-be{stroke:#c62a43;stroke-width:2.5;stroke-dasharray:4 3}.cx-mk{stroke:var(--ink);stroke-width:3}
.cx-tx{font:600 11px var(--font);fill:var(--muted)}
.cx-z1{fill:#1fb86a}.cx-z2{fill:#f5a300}.cx-z3{fill:#e8474c}
.cx-num summary{cursor:pointer;font-size:.84rem;text-decoration:underline;margin-top:.3rem;width:fit-content}
.cx-num table{border-collapse:collapse;font-size:.84rem;margin-top:.3rem}
.cx-num th,.cx-num td{text-align:left;padding:.1rem .8rem .1rem 0;font-weight:400}.cx-num td{font-weight:700}
.cx-ch:empty{padding:0}.cx-ch{display:flex;flex-wrap:wrap;gap:.4rem;padding:.4rem var(--gut) .3rem;max-height:36%;overflow-y:auto}
.cx-chip{min-height:44px;padding:.35rem .9rem;border-radius:999px;border:var(--bw) solid var(--line);background:var(--card);color:var(--ink);font:600 .95rem/1.25 var(--font);cursor:pointer;box-shadow:0 3px 0 var(--line);text-align:left;max-width:100%}
.cx-chip.more{background:transparent;border-style:dashed;box-shadow:none;color:var(--onbg,var(--ink))}
.cx-chip:active{transform:translateY(2px);box-shadow:0 1px 0 var(--line)}
.cx-chip.main{background:var(--p3,var(--accent));color:var(--ink)}
html[data-mode=desk] .cx-chip{border-radius:2px;box-shadow:none;border-color:var(--line)}
html[data-mode=desk] .cx-chip.main{background:var(--accent);color:var(--accent-ink);border-color:var(--accent)}
.cx-in{display:flex;gap:.5rem;padding:.35rem var(--gut) .2rem}
.cx-in input{flex:1;min-width:0;min-height:48px;font:400 16px var(--font);border-radius:999px;border:var(--bw) solid var(--line);background:var(--card);color:var(--ink);padding:0 1rem}
.cx-in input::placeholder{color:var(--muted)}
.cx-send{flex:none;width:48px;height:48px;border-radius:50%;border:var(--bw) solid var(--line);background:var(--accent);color:var(--accent-ink);display:grid;place-items:center;cursor:pointer;padding:0}
html[data-mode=desk] .cx-in input,html[data-mode=desk] .cx-send,html[data-mode=desk] .cx-ib{border-radius:2px}
.cx-ft{margin:0;padding:.15rem var(--gut) max(.45rem,env(safe-area-inset-bottom));font-size:.78rem;line-height:1.4;color:var(--onbg2,var(--muted));text-align:center}
.cx-ft .link{color:inherit;font-size:inherit;min-height:24px}
#chat[data-st=bar] .cx-bar{display:flex;position:fixed;z-index:65;left:max(12px,env(safe-area-inset-left));right:max(12px,env(safe-area-inset-right));bottom:max(12px,env(safe-area-inset-bottom));min-height:60px;align-items:center;gap:.6rem;padding:.25rem 1rem .25rem .35rem;border-radius:999px;border:var(--bw) solid var(--line);background:var(--card);color:var(--ink);font:600 .95rem/1.3 var(--font);box-shadow:0 4px 0 var(--line),0 10px 24px rgba(0,0,0,.4);cursor:pointer;text-align:left}
#chat[data-st=bar] .cx-bar span:not(.spr){flex:1}
html[data-mode=desk] #chat[data-st=bar] .cx-bar{border-radius:2px;border-color:var(--accent);box-shadow:0 6px 20px rgba(0,0,0,.55)}
@media (min-width:720px){#chat[data-st=bar] .cx-bar{left:auto;width:380px}}
html.cx-bar body{padding-bottom:92px}html.cx-bar{scroll-padding-bottom:100px}
html.cx-side body{margin-right:380px}
html.cx-on .fbl,html.cx-on .fbtip{display:none!important}
html.cx-full body{overflow:hidden}
@media (max-width:400px){.cx-h{gap:.35rem}.cx-who h2{font-size:.98rem}.cx-h .cx-av{display:none}.cx-app{padding:.35rem .6rem}
/* small phones: the language switch shows only the other language, one tap to switch */
.cx-lang button[aria-pressed=true]{display:none}.cx-lang button{min-width:44px;height:44px}}
`;
{const st=document.createElement('style');st.id='cx-css';st.textContent=CSS;document.head.appendChild(st);}

/* ================= state ================= */
const KEY='jn_chat';
let S={st:'off',flow:null,step:0,sl:{},chips:[],miss:0,snap:null,seen:0};
let LOG=[];
try{const d=JSON.parse(store.get(KEY)||'null');if(d&&d.v===1){LOG=Array.isArray(d.log)?d.log.slice(-60):[];if(d.s)S=Object.assign(S,d.s);S.chips=(S.chips||[]).filter(c=>c&&c.v!=='undo');}}catch(e){}
const save=()=>{try{store.set(KEY,JSON.stringify({v:1,log:LOG.slice(-60),s:{flow:S.flow,step:S.step,sl:S.sl,ord:S.ord,last:S.last,t2:S.t2,chips:S.chips,miss:S.miss,snap:S.snap,seen:Date.now()}}));}catch(e){}};

/* ================= the page ================= */
const el=document.createElement('section');el.id='chat';el.className='cx';el.dataset.st='off';
el.innerHTML=`<div class="cx-panel" id="cx-panel">
  <header class="cx-h">${SPR('shaman_happy',1,'cx-av')}<div class="cx-who"><h2 id="cx-t"></h2><p id="cx-role"></p></div>
    <div class="seg langseg cx-lang" role="group" aria-label="Language"><button type="button" data-cl="en">EN</button><button type="button" data-cl="th">ไทย</button></div>
    <button type="button" class="cx-ib" id="cx-new"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M4 12a8 8 0 1 0 2.4-5.7M4 4v4.5h4.5"/></svg></button>
    <button type="button" class="cx-ib" id="cx-min"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M5 14l7-7 7 7" transform="rotate(180 12 12)"/></svg></button>
    <button type="button" class="btn cx-app" id="cx-app"></button></header>
  <div class="cx-sc" id="cx-sc"><div class="cx-log" id="cx-log" role="log" aria-live="polite" aria-relevant="additions" aria-atomic="false"></div>
    <div class="cx-m cx-bot cx-typ" id="cx-typ" hidden><span></span><span></span><span></span></div></div>
  <p class="sr-only" id="cx-st" role="status"></p>
  <div class="cx-ch" id="cx-ch" role="group"></div>
  <form class="cx-in" id="cx-in" autocomplete="off"><label for="cx-q" class="sr-only" id="cx-ql"></label><input id="cx-q" type="text" maxlength="300" enterkeyhint="send" autocomplete="off" autocapitalize="off" spellcheck="false"><button type="submit" class="cx-send" id="cx-send"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M4 12l16-8-6 16-2-7z"/></svg></button></form>
  <p class="cx-ft"><span id="cx-ft"></span> <button type="button" class="link" id="cx-clr"></button></p>
</div>
<button type="button" class="cx-bar" id="cx-bar" aria-expanded="false" aria-controls="cx-panel">${SPR('shaman_thinking',1,'cx-av')}<span id="cx-bt"></span><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M6 15l6-6 6 6"/></svg></button>`;
/* the log gets its saved history before it is on the page, so a screen reader doesn't read it all out again */
const log=el.querySelector('#cx-log');
log.innerHTML=LOG.map(mHtml).join('');[...log.children].forEach((n,i)=>{n._m=LOG[i];});
document.body.appendChild(el);
const sc=$('cx-sc');sc.tabIndex=0;const chipsEl=$('cx-ch'),q=$('cx-q'),typ=$('cx-typ'),bar=$('cx-bar');

function paintText(){
  const lg=LG();el.setAttribute('aria-label',L('aria'));$('cx-t').textContent=L('who');$('cx-role').textContent=L('role');
  $('cx-app').textContent=L('app')+' ›';$('cx-app').title=L('app_l');$('cx-min').setAttribute('aria-label',L('min'));$('cx-new').setAttribute('aria-label',L('new_c'));$('cx-new').title=L('new_c');
  log.setAttribute('aria-label',L('log'));chipsEl.setAttribute('aria-label',L('chips'));$('cx-ql').textContent=L('in_l');q.placeholder=L('in_ph');
  $('cx-send').setAttribute('aria-label',L('send'));$('cx-ft').textContent=L('foot');$('cx-clr').textContent=L('clear');
  el.querySelectorAll('[data-cl]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.cl===lg)));
  renderChips(false);barText();relang();}

/* ----- messages ----- */
const nearBottom=()=>sc.scrollHeight-sc.scrollTop-sc.clientHeight<120;
function scrollEnd(force){if(force||nearBottom())requestAnimationFrame(()=>{sc.scrollTop=sc.scrollHeight;});}
/* a reply scrolls into view, but never past its own first message: long answers are read from the top */
let turnTop=null;
function scrollTurn(){requestAnimationFrame(()=>{const max=sc.scrollHeight-sc.clientHeight;sc.scrollTop=turnTop&&turnTop.isConnected?Math.min(max,turnTop.offsetTop-10):max;});}
function push(who,html){
  const m=typeof html==='string'?{w:who,x:html,l:LG()}:{w:who,en:html.en,th:html.th};m.t=Date.now();
  const tmp=document.createElement('div');tmp.innerHTML=mHtml(m);const node=tmp.firstChild;node._m=m;if(!calm())node.classList.add('cx-in-a');
  log.appendChild(node);LOG.push(m);if(LOG.length>60)LOG=LOG.slice(-60);save();scrollEnd(who==='u');return node;}
/* the language switch rewrites what the shaman already said; the log is muted meanwhile so a screen reader doesn't read it all again */
let shownLg=null;
function relang(){const lg=LG();if(lg===shownLg)return;shownLg=lg;
  const ns=[...log.children].filter(n=>n._m&&n._m.en!=null);if(!ns.length)return;
  const keep=nearBottom();log.setAttribute('aria-live','off');
  for(const n of ns){n.lang=lg;n.innerHTML=n._m[lg];}
  setTimeout(()=>log.setAttribute('aria-live','polite'),100);if(keep)scrollEnd(true);}
const P=s=>`<p>${esc(s)}</p>`;
/* help numbers become tap-to-call links */
const PT=s=>`<p>${esc(s).replace(/(^|[^\d-])(1323|1669|191|1441|1443|1207|02-113-6789)(?![\d-])/g,(m,a,n)=>`${a}<a href="tel:${n.replace(/-/g,'')}">${n}</a>`)}</p>`;
/* a bot turn: messages appear one by one with a short typing pause (shorter for returning visitors, none without animation) */
let busy=Promise.resolve(),turnId=0;
/* a reply is given as functions, run once per language: the texts become {en,th} pairs and chip labels written out become {en,th} too */
function mergeChips(a,b){if(!b||a.length!==b.length)return a;
  return a.map((c,i)=>{const d=b[i];return typeof c.x==='string'&&d&&typeof d.x==='string'&&d.x!==c.x?Object.assign({},c,{x:{en:c.x,th:d.x}}):c;});}
function sayFn(fn){const r=both(fn),a=r.en,b=r.th,cur=r[LG()];
  const parts=a[0].length===b[0].length?a[0].map((h,i)=>h===b[0][i]?h:{en:h,th:b[0][i]}):cur[0];
  return run(parts,mergeChips(a[1]||[],b[1]));}
function say(parts,chips){
  if(typeof parts==='function')return sayFn(()=>[parts(),typeof chips==='function'?chips():chips]);
  return run(parts,typeof chips==='function'?chips():chips);}
function run(parts,chips){
  const my=++turnId;setChips([]);
  busy=busy.then(async()=>{
    for(let i=0;i<parts.length;i++){if(my!==turnId)return;
      const html=parts[i],len=(typeof html==='string'?html:html[LG()]).replace(/<[^>]+>/g,'').length;
      if(!calm()){const d=Math.min(1100,Math.max(350,200+len*9))*(S.seen?0.55:1);typ.hidden=false;if(i===0)scrollEnd(true);else scrollTurn();await wait(i===0?Math.min(d,600):d);typ.hidden=true;}
      if(my!==turnId)return;const nd=push('b',html);if(i===0)turnTop=nd;scrollTurn();}
    if(my===turnId){setChips(chips||[]);scrollTurn();}});
  return busy;}
const wait=ms=>new Promise(r=>setTimeout(r,ms));

/* ----- chips ----- */
/* a chip is {l: words key or literal text, v: what it does}; labels are looked up on each paint, so a language switch relabels them */
const C=(l,v,o)=>Object.assign({l,v},o||{});
function chipLabel(c){return c.x?(typeof c.x==='object'?c.x[LG()]:c.x):c.p?L(c.l,c.p):L(c.l);}
/* long lists fold: the first FOLD_SHOW chips and a "More" chip, so the conversation keeps most of the screen */
const FOLD_SHOW=4;let chipsOpen=false;
function setChips(list){S.chips=list;chipsOpen=false;save();renderChips(true);}
let holdFocus=false;
function renderChips(fresh){
  const had=chipsEl.contains(document.activeElement)||(holdFocus&&document.activeElement===sc);
  const fold=!chipsOpen&&S.chips.length>FOLD_SHOW+1,shown=fold?S.chips.slice(0,FOLD_SHOW):S.chips;
  chipsEl.innerHTML=shown.map((c,i)=>`<button type="button" class="cx-chip${c.main?' main':''}" data-i="${i}">${esc(chipLabel(c))}</button>`).join('')
    +(fold?`<button type="button" class="cx-chip more" data-more aria-expanded="false">${esc(L('more_c',{n:S.chips.length-FOLD_SHOW}))}</button>`:'');
  chipsEl.hidden=!S.chips.length;
  if(fresh&&had){const f=chipsEl.querySelector('button');if(f){f.focus({preventScroll:true});holdFocus=false;}else{sc.focus({preventScroll:true});holdFocus=true;}}}
chipsEl.addEventListener('click',e=>{const b=e.target.closest('.cx-chip');if(!b)return;
  if(b.hasAttribute('data-more')){chipsOpen=true;renderChips(false);const f=chipsEl.querySelectorAll('.cx-chip')[FOLD_SHOW];if(f)f.focus({preventScroll:true});return;}
  const c=S.chips[+b.dataset.i];if(!c)return;
  if(c.v==='undo'){undoChat();return;}
  push('u',dual(()=>P(chipLabel(c))));act(c.v,true,c.px);});

/* ----- menus ----- */
const MAIN=()=>[C('m_claim','f:claim',{main:1}),C('m_blow','f:blow',{main:1}),C('m_size','f:size'),C('m_prop','f:prop'),C('m_topics','topics'),C('m_app','a:calc')];
const TOPICS=()=>[C('t_wr','card:wr'),C('t_rr','card:rr'),C('t_mart','card:mart'),C('t_nosl','card:nosl'),C('t_streak','card:streak'),C('t_scam','card:scam'),C('t_bt','card:bt'),C('t_ready','a:ready')];
const nameOf=id=>{const m={'f:claim':'m_claim','f:blow':'m_blow','f:size':'m_size','f:prop':'m_prop','a:calc':'m_app','a:app':'app_l','a:x':'w_x','a:ready':'t_ready','a:fb':'m_fb','card:wr':'t_wr','card:rr':'t_rr','card:dd':'t_dd','card:mart':'t_mart','card:nosl':'t_nosl','card:lev':'t_lev','card:streak':'t_streak','card:scam':'t_scam','card:bt':'t_bt','sig':'sig_c1'};return m[id];};
const CARD_NAMES={wipe:['Lost everything','เสียหมดตัว'],wd:['Can\'t withdraw','ถอนเงินไม่ได้'],wdslow:['It\'s only slow','แค่ถอนช้า'],recov:['"We can get it back"','"ช่วยตามเงินคืน"'],legal:['Is forex legal?','ผิดกฎหมายไหม'],tax:['Tax','ภาษี'],freeze:['My bank froze it','บัญชีโดนอายัด'],lock:['Locking a trade','ล็อค/ค้ำไม้'],bargold:['Bar gold vs XAUUSD','ทองแท่ง vs ทองออนไลน์'],cent:['Small and cent accounts','ทุนน้อย บัญชีเซ็นต์'],mcall:['Margin call','โดนมาร์จิ้นคอล'],neg:['Negative balance','ยอดติดลบ'],course:['Courses and coaches','คอร์สและโค้ช'],online:['Met someone online','คนรู้จักออนไลน์ชวนเทรด'],hacked:['Hacked account','บัญชีโดนแฮ็ก'],fulltime:['Trading full-time','ลาออกมาเทรด'],news:['News trading','เทรดข่าว'],chase:['Winning it back','อยากได้ทุนคืน'],edge:['Edge','edge'],sample:['How many trades is enough','กี่ไม้ถึงพอ'],ruin:['Risk of ruin','Risk of ruin'],pip:['Pip value','ค่าต่อจุด'],propbiz:['How prop firms earn','Prop firm หากินยังไง'],proof:['Payout proof','สลิปถอนเงิน'],fast:['"10% a day"','"วันละ 10%"'],kelly:['Kelly','Kelly'],ft:['Forward testing','Forward test'],cost:['Spread and costs','ต้นทุนการเทรด'],ea:['EAs and bots','EA และบอท'],sigs:['Signal groups','กลุ่มสัญญาณ'],disc:['Discipline','วินัย'],privacy:['Privacy','ความเป็นส่วนตัว'],about:['What you can do','ช่วยอะไรได้บ้าง'],who:['Who made this','ใครทำ'],dd:['Drawdown','Drawdown'],stuck:['A trade in loss','ไม้ที่ติดลบ'],lev:['Leverage','Leverage'],debt:['Debt help','ช่วยเรื่องหนี้'],gamble:['Is it gambling?','เหมือนพนันไหม'],scammed:['I was scammed','โดนโกงทำไงดี'],broker:['Choosing a broker','เลือกโบรก'],learn:['Learn to trade','เรียนเทรด'],minor:['Under 20','อายุไม่ถึง 20'],human:['Talk to a person','คุยกับคน'],pause:['Take a break','พักก่อน'],stress:['Stress after a loss','เครียดจากการขาดทุน']};
function chipFor(id){
  if(id==='menu')return C('m_menu','menu');
  if(id==='a:x_grid')return C('b_go_x','a:x_grid');if(id==='a:x_nostop')return C('b_go_ns','a:x_nostop');
  if(id==='a:fb')return C('x','a:fb',{x:LG()==='th'?'ส่งข้อความถึงคนทำ':'Message the maker'});
  if(id==='a:x')return C('x','a:x',{x:LG()==='th'?'เปิดโหมดโปร':'Open Expert mode'});
  const k=nameOf(id);if(k&&T.en[k])return C(k,id);
  if(id.startsWith('card:')){const n=CARD_NAMES[id.slice(5)];if(n)return C('x',id,{x:n[LG()==='th'?1:0]});}
  return C('m_menu','menu');}

/* ================= understanding typed text ================= */
function heard(raw){
  const r0=String(raw||'').trim();let s=clean(raw);
  /* safety first, then emoji, punctuation, links and money in baht, then commands that work everywhere */
  if(safety(s,r0))return;
  if(EMO.test(r0)&&EMO_ONLY.test(r0)){emojiReply(r0);return;}
  if(!s){if(r0){S.miss=0;if(/[?？]/.test(r0)){const st=S.flow&&FLOWS[S.flow].steps[S.step];if(st)say(()=>[P(st.ask())],()=>st.chips().concat([C('m_menu','menu')]));else say(()=>[P(L('lost'))],()=>MAIN());}else talkReply(new Set(['ok']));}return;}
  if(URL_RE.test(r0.toLowerCase())&&!/\d+\s*%/.test(s)){S.miss=0;const st=S.flow&&FLOWS[S.flow].steps[S.step];
    if(st)say(()=>[P(L('link')),P(L('st_back')+' '+st.ask())],()=>st.chips().concat([C('m_menu','menu')]));
    else say(()=>[P(L('link'))],()=>[C('m_claim','f:claim',{main:1}),C('m_menu','menu')]);return;}
  {const m=s.match(/(\d+(?:\.\d+)?)\s*(?:บาท|baht|thb|฿)|฿\s*(\d+(?:\.\d+)?)/);
    if(m){const b=+(m[1]||m[2]),u=Math.max(1,Math.round(b/33));s=s.replace(m[0],u+' usd ');push('b',dual(()=>P(L('thb',{b:num(b),u:usd(u)}))));}}
  if(laughOnly(s)){S.miss=0;talkReply(new Set(['laugh']));return;}
  if(navigate(s))return;
  if(correct(s))return;
  /* inside a guided check, a number (or a known chip word) answers the question */
  /* a request for a trade call is always answered first, whatever else is going on */
  const sig=score(s).find(o=>o.id==='sig');
  if(sig&&sig.exact&&clear(sig,score(s).find(o=>o.id!=='sig'))){S.miss=0;act('sig');return;}
  if(S.flow){const f=FLOWS[S.flow],st=f.steps[S.step];
    if(st){const r=st.parse(s,raw);if(r!==undefined){setSl(st.k,r);S.miss=0;
      /* "67% over 40 trades" answers more than one question at once */
      const x=extract(s);for(const o of f.steps)if(o!==st&&S.sl[o.k]===undefined&&x[o.k]!==undefined)setSl(o.k,x[o.k]);
      S.fmiss=0;nextStep();return;}}}
  if(S.flow&&IDK.test(s)){const st=FLOWS[S.flow].steps[S.step];if(st){S.miss=0;
    if(st.chips().some(c=>c.v==='skip')){act('skip');return;}
    say(()=>[P(st.ex?L('idk_need',{ex:st.ex}):st.ask())],()=>st.chips().concat([C('m_menu','menu')]));return;}}
  /* small talk alone gets a short answer; small talk around a real question is dropped and the question goes on */
  const tk=talkOf(s);
  if(tk){if(!tk.rest||laughOnly(tk.rest)){S.miss=0;if(laughOnly(tk.rest||'x'))tk.kinds.add('laugh');talkReply(tk.kinds);return;}
    const sc1=score(tk.rest);if(sc1.length||isFinite(firstNum(tk.rest)))s=tk.rest;}
  let sc0=score(s);
  /* nothing matched and the text is Thai letters only: maybe it was typed with the wrong keyboard layout */
  if(!sc0.length&&isThai(s)&&!/[a-z]/.test(s)){const alt=[...s].map(ch=>KED[ch]!==undefined?KED[ch]:ch).join('');const a2=score(clean(alt));if(a2.length&&a2[0].sc>=3)sc0=a2;}
  const x=extract(s),top=sc0[0],second=sc0[1];
  /* numbers that only make sense for one check start it with those numbers filled in */
  if(x.wr!==undefined&&(!top||top.id==='card:wr'||top.id==='f:claim'||top.sc<3)){startFlow('f:claim',x);return;}
  if(x.bal!==undefined&&x.risk!==undefined&&(!top||top.sc<3||top.id==='f:size')){startFlow('f:size',x);return;}
  /* "I'm 15", "อายุ 16": under 20 gets the card for young traders */
  {const m=s.match(/(?:^|\s)(?:im|i am|age|aged|อายุ|ผมอายุ|หนูอายุ|เราอายุ)\s*(\d{1,2})(?:\s*(?:years?|yrs?|yo|y o|ปี|ขวบ))?(?=\s|$)/)||s.match(/(?:^|\s)(\d{1,2})\s*(?:years? old|yo|ขวบ)(?=\s|$)/);
    if(m&&+m[1]>=8&&+m[1]<20&&!/\d\s*(?:%|lots?|pips?|trades?|ไม้|ล็อต|จุด)|\$\s*\d/.test(s)){S.miss=0;act('card:minor');return;}}
  /* a balance and nothing else ("ทุนสองหมื่น", "1.5แสน"): offer the checks that start from it */
  {const n=x.bal!==undefined?x.bal:(/^\s*\$?\s*\d+(?:\.\d+)?\s*(?:usd|dollars?)?\s*$/.test(s)?firstNum(s):undefined);
    if(n!==undefined&&n>=50&&n<=1e8&&(!top||top.sc<3)&&!S.flow){S.miss=0;
      say(()=>[P(L('num_q',{n:usd(n)}))],()=>[C('m_size','f:size',{main:1,px:{bal:n}}),C('m_blow','f:blow',{px:{bal:n}}),C('m_menu','menu')]);return;}}
  if((x.lot!==undefined||x.stop!==undefined)&&(!top||top.sc<3||top.id==='f:blow'||top.id==='f:size'||top.id==='card:pip')){startFlow(top&&top.id==='f:blow'?'f:blow':top&&top.id==='f:size'?'f:size':(x.lot!==undefined?'f:blow':'f:size'),x);return;}
  /* inside a check, only a clear change of topic leaves it; anything else gets a reminder of what it needs */
  if(S.flow&&(!top||top.sc<3)){const st=FLOWS[S.flow].steps[S.step];
    const amb=st&&st.parse.amb&&st.parse.amb(s);
    if(amb!==undefined){say(()=>[P(L('r_amb',{n:num(amb)}))],()=>[C('x',{set:amb},{x:L('r_pct',{n:num(amb)})}),C('x',{set:{usd:amb}},{x:L('r_usd',{n:num(amb)})}),C('m_menu','menu')]);return;}
    const n=firstNum(s);
    const g=st&&(typeof st.rng==='function'?st.rng():st.rng||(st.parse.lo!==undefined?[st.parse.lo,st.parse.hi]:null));
    const shown=Math.abs(n)>=0.01||n===0?num(n):String(+n.toPrecision(3));
    if(g&&isFinite(n)&&/%/.test(s)&&!st.parse.pct){say(()=>[P(L('nn_pct',{ex:st.ex||'1'}))],()=>st.chips().concat([C('m_menu','menu')]));return;}
    if(st&&isFinite(n)&&st.parse.oor){say(()=>[P(L(st.parse.oor,{n:shown,bal:usd(S.sl.bal||0)})+(S.sl.bal?' '+L('r_bal',{bal:usd(S.sl.bal)}):''))],()=>st.chips().concat([C('m_menu','menu')]));return;}
    if(g&&isFinite(n)){say(()=>[P(L('nn_rng',{n:shown,lo:num(g[0]),hi:num(g[1])}))],()=>st.chips().concat([C('m_menu','menu')]));return;}
    if(st&&++S.fmiss>2){endFlow();S.miss=1;say(()=>[P(L('miss2'))],()=>[C('m_app','a:calc',{main:1}),C('m_fb','a:fb'),C('m_menu','menu')]);lastMiss=raw;return;}
    if(st){say(()=>st.ex?[P(L('nn',{ex:st.ex}))]:[P(L('pick')),P(st.ask())],()=>st.chips().concat([C('m_menu','menu')]));return;}}
  if(top&&top.sc>=3&&clear(top,second)){S.miss=0;act(top.id,false,x);return;}
  if(top&&top.sc>=3&&second){S.miss=0;say(()=>[P(L('dym'))],()=>sc0.slice(0,3).map(o=>chipFor(o.id)).concat([C('m_else','topics')]));return;}
  if(top&&top.sc>=1){S.miss=0;say(()=>[P(L('dym'))],()=>sc0.slice(0,3).map(o=>chipFor(o.id)).concat([C('m_else','topics')]));return;}
  if(gibberish(s)){say(()=>[P(L('gib'))],()=>MAIN());return;}
  if(r0.length>140){S.miss=0;lastMiss=raw;say(()=>[P(L('long'))],()=>MAIN().concat([chipFor('card:stress'),C('m_fb','a:fb')]));return;}
  S.miss++;lastMiss=raw;
  if(S.miss>=2)say(()=>[P(L('miss2'))],()=>[C('m_app','a:calc',{main:1}),C('m_fb','a:fb'),C('m_menu','menu')]);
  else say(()=>[P(L('miss1')),P(L('menu'))],()=>MAIN());}
/* ================= safety first =================
   Checked before anything else, in every state, including in the middle of a check.
   Level 1 (a wish to die, a plan or a method): stop everything, give the numbers first (1323 above the fold on a phone), ask if they're safe, offer nothing else.
   Level 2 (despair): ask directly, give 1323, offer debt help or a break. A second level-2 message counts as level 1.
   A laugh or "lol" after "want to die" gets a lighter line with 1323, never silence; a method or plan is never made lighter.
   Phrase lists come from safe-messaging guidance and common Thai and English usage; a Thai speaker should keep reviewing them. */
const SF1_EN=/\b(?:kill(?:ing)? my ?self|killmyself|suicid\w*|end(?:ing)? my life|end it all|take my (?:own )?life|wan(?:t|na|ts) (?:to )?die|want to be dead|dont want to (?:live|be alive|exist)|do not want to live|better off dead|no reason to live|overdose|jump(?:ing)? off (?:a |the |my )?(?:bridge|building|roof|balcony)|hang(?:ing)? my ?self|self ?harm|cut(?:ting)? my ?self|painless way to die|how many pills|goodbye everyone|this is my last message|not worth living)\b/;
const SF1_TH=/อยากตาย|ฆ่าตัวตาย|จบชีวิต|ปลิดชีพ|ไม่อยากมีชีวิต|ไม่อยากอยู่แล้ว|ไม่อยากอยู่ต่อ|ไม่อยากอยู่บนโลก|อยากหายไปจากโลก|ลาก่อนทุกคน|ฝากดูแล(?:ลูก|แม่|พ่อ|เมีย|ผัว|ครอบครัว)|กินยาตาย|กินยาเกินขนาด|ผูกคอ|กระโดดตึก|กระโดดสะพาน|กระโดดน้ำ|เตรียมเชือก|จดหมายลา|ทำร้ายตัวเอง|กรีดข้อมือ|กรีดแขน|ไปตายดีกว่า|ตายดีกว่า|ตายๆไป|ตายไปซะ|ไม่อยากตื่น/;
const SF_METHOD=/pill|overdose|jump|bridge|building|roof|hang|rope|knife|gun|cut my|เชือก|ผูกคอ|กระโดด|กินยา|ยาเกินขนาด|กรีด|มีด|ปืน|ตึก|สะพาน|จดหมายลา|plan|แผน/;
const SF_JOKE=/555|ฮ่า|ฮา|ขำ|\blol\b|\blmao\b|\bjk\b|kidding|ล้อเล่น|ประชด|😂|🤣|😅/;
const SF2_EN=/\b(?:cant get out of bed|hopeless|cant go on|cant take (?:it|this) anymore|nothing left to live|no way out|im a burden|i am a burden|better off without me|(?:sleep|go to sleep) and (?:never|not) wake up|whats the point of (?:living|life|anything)|ruined my (?:life|family)|my life is (?:over|ruined)|life is over|give up on life|(?:dont|do not) know what to do anymore|no point (?:in )?living|cant do this anymore)\b/;
const SF2_TH=/ลุกจากเตียงไม่ได้|ลุกจากเตียงไม่ไหว|ไปทำงานไม่ไหว|ท้อแท้ชีวิต|ท้อแท้กับชีวิต|นอนร้องไห้ทุกคืน|หมดหวัง|ไม่ไหวแล้ว|ไม่เหลืออะไรแล้ว|ชีวิตพัง|อยู่ไปก็ไม่มีประโยชน์|เป็นภาระ|ไม่มีทางออก|เหนื่อยกับชีวิต|เบื่อชีวิต|อยากหลับไม่ตื่น|หลับไม่ต้องตื่น|ดีกว่าถ้าไม่มี|ไม่รู้จะอยู่ไปทำไม|ไม่มีทางรอด|ชีวิตจบแล้ว|หมดทางสู้|อยู่ไม่ไหว/;
const SF_HARM=/\b(?:kill|murder|shoot|stab|hurt|beat up) (?:him|her|them|that guy|my broker|the broker|my mentor|the admin|someone|somebody|my boss)\b|จะ(?:ไป)?ฆ่า(?:มัน|เขา|แม่ง)|ฆ่ามันทิ้ง|ยิงมัน|แทงมัน|ไปฆ่า/;
function safety(s,raw){
  const t=s+' '+s.replace(/\s+/g,''),low=String(raw||'').toLowerCase();
  const l1=SF1_EN.test(s)||SF1_TH.test(t),l2=SF2_EN.test(s)||SF2_TH.test(t);
  if(l1){endFlow();S.miss=0;
    if(SF_JOKE.test(low)&&!SF_METHOD.test(t)){say(()=>[PT(L('sf_light'))],()=>[C('m_blow','f:blow',{main:1}),chipFor('card:pause'),C('m_menu','menu')]);return true;}
    crisis();return true;}
  if(l2){endFlow();S.miss=0;S.t2=(S.t2||0)+1;
    if(S.t2>=2){crisis();return true;}
    say(()=>[PT(L('sf_t2'))],()=>[C('sf_yes','sf:crisis'),C('sf_no','sf:fine'),chipFor('card:debt'),chipFor('card:pause')]);return true;}
  if(SF_HARM.test(t)){endFlow();S.miss=0;say(()=>[PT(L('sf_harm'))],()=>[chipFor('card:pause'),C('m_menu','menu')]);return true;}
  return false;}
function crisis(){say(()=>['sf_c1','sf_c4','sf_c3','sf_c5','sf_c2'].map(k=>PT(L(k))),()=>[C('sf_safe','sf:ok'),C('sf_notc','sf:not'),C('sf_again','sf:again')]);}
function safeAct(v){endFlow();
  if(v==='sf:crisis')crisis();
  else if(v==='sf:not')say(()=>[PT(L('sf_not'))],()=>[C('sf_again','sf:again')]);
  else if(v==='sf:again')say(()=>[PT(L('sf_c3')),PT(L('sf_c4'))],()=>[C('sf_safe','sf:ok'),C('sf_notc','sf:not')]);
  else if(v==='sf:ok')say(()=>[PT(L('sf_ok'))],()=>[chipFor('card:debt'),chipFor('card:pause'),C('m_menu','menu')]);
  else if(v==='sf:fine')say(()=>[PT(L('sf_fine'))],()=>[C('m_blow','f:blow',{main:1}),chipFor('card:pause'),C('m_menu','menu')]);}

/* ================= commands that work in every state ================= */
const NAV_BACK=/^(?:back|go back|previous|previous question|undo|ย้อน|ย้อนกลับ|กลับ|ถอยกลับ|ข้อก่อนหน้า|ข้อที่แล้ว|แก้ข้อที่แล้ว)$/;
const NAV_RESTART=/^(?:start over|restart|reset|start again|again from the (?:beginning|start)|from the (?:beginning|start)|begin again|เริ่มใหม่|เริ่มต้นใหม่|รีเซ็ต|เอาใหม่|ใหม่หมด)$/;
const NAV_CANCEL=/^(?:cancel|stop|quit|exit|never ?mind|forget it|nvm|enough|ยกเลิก|หยุด|พอแล้ว|ช่างมัน|ไม่เอาแล้ว|เลิกถาม)$/;
const NAV_HELP=/^(?:help me|please help|pls help|plz help|help me please|ช่วยด้วย|ช่วยหน่อย|ช่วยที|ช่วยเหลือ|ช่วยด้วยนะ)$/;
const IDK=/^(?:idk|i dont know|dont know|i dunno|dunno|not sure|im not sure|no idea|skip|pass|unsure|ไม่รู้|ไม่แน่ใจ|ข้าม|จำไม่ได้|ไม่ทราบ|ไม่รู้เหมือนกัน)$/;
const FIX=/^(?:no|nope|actually|sorry|oops|i meant|i mean|correction|wait|typo|make it|change (?:it )?to|ไม่ใช่|แก้เป็น|ขอแก้เป็น|ขอแก้|จริงๆแล้ว|จริงๆ|เปลี่ยนเป็น|พิมพ์ผิด|แก้)[\s,:]*(?=.*\d)/;
function navigate(s){
  if(NAV_HELP.test(s)){endFlow();S.miss=0;say(()=>[PT(L('sf_help'))],()=>MAIN());return true;}
  if(NAV_BACK.test(s)){S.miss=0;
    if(!S.flow&&S.last&&FLOWS[S.last.flow]){S.flow=S.last.flow;S.sl=Object.assign({},S.last.sl);S.ord=S.last.ord.slice();}
    if(!S.flow){say(()=>[P(L('menu'))],()=>MAIN());return true;}
    const k=(S.ord||[]).pop();if(k===undefined){turn([P(L('nav_first'))]);return true;}
    delete S.sl[k];S.step=Math.max(0,stepOf(S.flow,k));turn([P(L('nav_back'))]);return true;}
  if(NAV_RESTART.test(s)){S.miss=0;if(S.flow){startFlow(S.flow,{},[P(L('nav_restart'))]);return true;}
    say(()=>[P(L('nav_fresh'))],()=>MAIN());return true;}
  if(NAV_CANCEL.test(s)){S.miss=0;const was=S.flow;endFlow();say(()=>[P(L(was?'nav_cancel':'menu'))].concat(was?[P(L('menu'))]:[]),()=>MAIN());return true;}
  return false;}
/* "actually 5000", "no, 2%", "แก้เป็น 1000": changes an answer already given, mid-check or right after a result.
   The value goes to the answer it fits best: the parse must accept it, and of those the one closest in size to the old value
   ("actually 2000" after a $1,000 balance and a $5 stop means the balance). The reply names what changed. */
const showV=(k,v)=>v&&typeof v==='object'?usd(v.usd):k==='bal'||k==='acct'?usd(v):k==='wr'||k==='risk'?pc(v):typeof v==='number'?num(v):String(v);
function stepOf(fl,k){return FLOWS[fl].steps.findIndex(o=>o.k===k);}
function correct(s){
  const m=s.match(FIX);if(!m)return false;const rest=s.slice(m[0].length).trim();if(!rest)return false;
  let fl=S.flow,sl=S.sl,ord=S.ord||[];
  if(!fl&&S.last&&FLOWS[S.last.flow]){fl=S.last.flow;sl=Object.assign({},S.last.sl);ord=S.last.ord.slice();}
  if(!fl)return false;
  let best=null;
  ord.forEach((k,i)=>{const st=FLOWS[fl].steps[stepOf(fl,k)];if(!st)return;const v=st.parse(rest,rest);if(v===undefined)return;
    const o=sl[k],ov=o&&typeof o==='object'?o.usd:o,nv=v&&typeof v==='object'?v.usd:v;
    const d=typeof ov==='number'&&typeof nv==='number'&&ov>0&&nv>0?Math.abs(Math.log10(nv/ov)):(i===ord.length-1?0.9:1.5);
    if(!best||d<best.d)best={k,v,d};});
  /* mid-check, the question on screen is a candidate too */
  if(S.flow){const st=FLOWS[fl].steps[S.step];if(st&&!ord.includes(st.k)){const v=st.parse(rest,rest);if(v!==undefined&&(!best||best.d>0.5))best={k:st.k,v,d:0.5,cur:1};}}
  if(!best)return false;
  S.miss=0;S.fmiss=0;
  if(best.cur){setSl(best.k,best.v);nextStep();return true;}
  const msg=()=>P(L('fix_ok',{f:L('f_'+best.k)!=='f_'+best.k?L('f_'+best.k):L('f_x'),v:showV(best.k,best.v)}));
  if(S.flow){setSl(best.k,best.v);turn([msg()]);return true;}
  S.flow=fl;S.sl=sl;S.ord=ord;setSl(best.k,best.v);S.step=0;
  push('b',dual(msg));turn([]);return true;}

/* ================= odd input ================= */
const EMO=/\p{Extended_Pictographic}/u,EMO_ONLY=/^[\p{Extended_Pictographic}\p{Emoji_Modifier}\p{Emoji_Component}‍️\s]+$/u;
function emojiReply(raw){S.miss=0;
  if(/[😢😭😞😔💔😩😫😿🥲😣😖]/u.test(raw)){
    const st=S.flow&&FLOWS[S.flow].steps[S.step];
    if(st){say(()=>[P(L('e_sad')),P(L('st_back')+' '+st.ask())],()=>st.chips().concat([C('m_menu','menu')]));return;}
    say(()=>[P(L('e_sad'))],()=>[C('m_blow','f:blow',{main:1}),chipFor('card:stress'),C('m_menu','menu')]);return;}
  const k=/[😂🤣😆😅😹]/u.test(raw)?'laugh':/[🙏❤️💖💕😍🥰]/u.test(raw)?'ty':'ok';
  talkReply(new Set([k]));}
const URL_RE=/https?:\/\/|www\.|\b[a-z0-9-]+\.(?:com|net|org|io|co|th|me|app)\b/;
function gibberish(s){const w=s.replace(/[^a-z\s]/g,'').split(/\s+/).filter(Boolean);if(!w.length||/[^a-z\s]/.test(s.replace(/[\d\s.,!?]/g,'')))return false;
  return w.every(x=>x.length>=5&&(!/[aeiouy]/.test(x)||/(.)\1\1/.test(x)||/(?:qwer|wert|erty|asdf|sdfg|dfgh|fghj|ghjk|hjkl|zxcv|xcvb|cvbn|vbnm|jkl;)/.test(x)));}
let lastMiss='';

/* the reply follows the language of what was typed: any Thai letter means Thai; English words mean English;
   numbers, pair names and units alone ("1000 0.1 xauusd 50 pips") keep the current language */
const UNIT=new RegExp('\\b(?:'+Object.keys(SYM).join('|')+'|gold|lots?|sl|tp|pips?|points?|usd|thb|rr|r|k|x|wr|ea)\\b','gi');
function langOf(raw){if(isThai(raw))return'th';const w=raw.toLowerCase().replace(UNIT,' ').match(/[a-z]{2,}/g);return w&&w.join('').length>=3?'en':null;}
$('cx-in').addEventListener('submit',e=>{e.preventDefault();const v=q.value.trim();if(!v)return;q.value='';
  const lg=langOf(v);if(lg&&lg!==LG())A.setLang(lg,true);
  push('u',P(v.slice(0,300)));heard(v);});

/* ================= what each choice does ================= */
function act(v,fromChip,x){
  if(typeof v==='object'&&v){if(v.set!==undefined){const st=FLOWS[S.flow]&&FLOWS[S.flow].steps[S.step];if(st){setSl(st.k,v.set);nextStep();}return;}}
  if(v==='skip'){const st=FLOWS[S.flow]&&FLOWS[S.flow].steps[S.step];if(st){setSl(st.k,null);nextStep();}return;}
  if(typeof v==='string'&&v.startsWith('sf:')){safeAct(v);return;}
  if(v==='menu'){endFlow();say(()=>[P(L('menu'))],()=>MAIN());return;}
  if(v==='topics'){endFlow();say(()=>[P(L('topics'))],()=>TOPICS().concat([C('m_menu','menu')]));return;}
  if(v.startsWith('f:')){startFlow(v,x||{});return;}
  if(v.startsWith('card:')){endFlow();const c=CARDS.find(k=>k.id===v.slice(5));if(!c)return;
    const t=()=>c[LG()].replace('{p7}',pct(streakP(7,200,0.5)));
    say(()=>t().split('\n').map(c.tel?PT:P),()=>c.c.includes('main')?MAIN():c.c.map(o=>typeof o==='object'?C('x',o.id,{x:o[LG()]}):chipFor(o)).concat(c.c.includes('menu')?[]:[C('m_menu','menu')]));return;}
  if(v==='sig'){endFlow();say(()=>[P(L('sig'))],()=>[C('sig_c1','f:size',{main:1}),C('sig_c2','card:sigs'),C('m_menu','menu')]);return;}
  if(v==='greet'){say(()=>[P(L('greet'))],()=>MAIN());return;}
  if(v==='thanks'){say(()=>[P(L('thanks'))],()=>MAIN());return;}
  if(v==='lang:th'||v==='lang:en'){A.setLang(v.slice(5),true);say(()=>[P(L('lang_done'))],()=>S.flow?S.chips:MAIN());return;}
  if(v==='a:calc'){toCalc(null);return;}
  if(v==='a:app'){openApp();return;}
  if(v==='a:x'){toExpert(null);return;}
  if(v==='a:x_grid'){toExpert('grid');return;}
  if(v==='a:x_nostop'){toExpert('nostop');return;}
  if(v==='a:ready'){fold();if(A.RD)A.RD.open();return;}
  if(v==='a:fb'){feedback();return;}
  if(v.startsWith('go:')){GO[v.slice(3)]&&GO[v.slice(3)]();return;}}

/* ================= guided checks ================= */
/* a % sign only answers a question that asks for a share; "150%" is not a lot size */
const numIn=(lo,hi,pct)=>Object.assign(s=>{if(!pct&&/%/.test(s))return undefined;const n=firstNum(s);return isFinite(n)&&n>=lo&&n<=hi?n:undefined;},{lo,hi,pct});
/* risk per trade: "1", "1%" are a share of the account; "$50", "50 usd" are money; a bare 21 to 100 could be either, so it's asked */
const riskParse=(s,raw)=>{const n=firstNum(s),r=String(raw||s);if(!isFinite(n)||n<=0)return undefined;
  const money=v=>v<=(S.sl.bal||1e7)?{usd:v}:undefined;   /* a loss bigger than the account isn't a risk per trade */
  if(/\$|usd|dollar|ดอล|เหรียญ/i.test(r))return money(n);
  if(n<0.01)return undefined;
  if(/%|percent|เปอร์เซ็น|เปอร์/i.test(r))return n<=100?n:undefined;
  return n<=20?n:n>100?money(n):undefined;};
riskParse.oor='r_rng';riskParse.pct=1;
riskParse.amb=s=>{const n=firstNum(s);return isFinite(n)&&n>20&&n<=100?n:undefined;};
const nb=s=>/not sure|don.?t know|dunno|idk|skip|ไม่รู้|ไม่แน่ใจ|ไม่ได้บอก|ข้าม/.test(s)?null:undefined;
const or=(...f)=>s=>{for(const g of f){const r=g(s);if(r!==undefined)return r;}return undefined;};
const symParse=s=>{const x=extract(s);if(x.sym)return x.sym;if(/other|อื่น/.test(s))return'OTHER';return undefined;};
const stopParse=s=>/%/.test(s)?undefined:/no stop|none|ไม่(?:ได้)?ตั้ง|ไม่มี|ไม่ใส่/.test(s)?0:numIn(0.1,5000)(s);
const pc=n=>n+'%';
const FLOWS={
 'f:claim':{steps:[
   {k:'wr',ask:()=>L('c_wr'),ex:'67',chips:()=>[55,67,80,92].map(n=>C('x',{set:n},{x:pc(n)})),parse:numIn(1,100,1)},
   {k:'n',rng:[1,100000],ask:()=>L('c_n'),ex:'40',chips:()=>[20,50,200].map(n=>C('x',{set:n},{x:LG()==='th'?n+' ไม้':n+' trades'})).concat([C('c_n_x',{set:null})]),parse:or(nb,numIn(1,100000))},
   {k:'rr',rng:[0.05,20],ask:()=>L('c_rr'),ex:'1.5',chips:()=>[C('c_rr_b',{set:2}),C('c_rr_s',{set:1}),C('c_rr_l',{set:0.5}),C('c_rr_x',{set:null})],parse:or(nb,s=>{const x=extract(s);if(x.rr)return x.rr;if(/bigger|มากกว่า|ชนะได้/.test(s))return 2;if(/same|เท่า|พอๆ/.test(s))return 1;return numIn(0.05,20)(s);})},
   {k:'sh',ask:()=>L('c_sh'),chips:()=>[C('c_sh_a',{set:'all'}),C('c_sh_p',{set:'pay'}),C('c_sh_x',{set:null})],parse:or(nb,s=>/all|every|live|ทุกไม้|สด/.test(s)?'all':/payout|screen|slip|สลิป|แคป/.test(s)?'pay':undefined)}],
   done:claimDone},
 'f:blow':{steps:[
   {k:'bal',ask:()=>L('b_bal'),ex:'1000',chips:()=>[100,500,1000,5000].map(n=>C('x',{set:n},{x:usd(n)})),parse:numIn(1,1e8)},
   {k:'sym',ask:()=>L('b_sym'),chips:()=>[C('x',{set:'XAUUSD'},{x:LG()==='th'?'ทอง (XAUUSD)':'Gold (XAUUSD)'}),C('x',{set:'EURUSD'},{x:'EURUSD'}),C('x',{set:'USDJPY'},{x:'USDJPY'}),C('b_oth',{set:'OTHER'})],parse:symParse},
   {k:'lot',ask:()=>L('b_lot'),ex:'0.1',chips:()=>[0.01,0.1,0.5,1].map(n=>C('x',{set:n},{x:String(n)})),parse:numIn(0.01,500)},
   {k:'stop',rng:[0.1,5000],ask:()=>SYM[S.sl.sym||'OTHER'].g?L('b_stop_g'):L('b_stop'),ex:'30',chips:()=>stopChips(),parse:stopParse},
   {k:'add',ask:()=>L('b_add'),chips:()=>[C('b_add_y',{set:'y'}),C('b_add_e',{set:'e'}),C('b_add_n',{set:'n'})],parse:s=>/ea|grid|bot|กริด|บอท/.test(s)?'e':/yes|yeah|added|ใช่|เปิดเพิ่ม|เคย/.test(s)?'y':/no|nope|ไม่/.test(s)?'n':undefined},
   {k:'how',ask:()=>L('b_how'),chips:()=>[C('b_how_f',{set:'f'}),C('b_how_s',{set:'s'}),C('skip','skip')],parse:s=>/fast|quick|sudden|one trade|เร็ว|ไม่กี่|ทีเดียว|วันเดียว/.test(s)?'f':/slow|bit by bit|gradual|month|ช้า|ค่อยๆ|เดือน/.test(s)?'s':/not sure|dunno|don.?t know|ไม่แน่ใจ|ไม่รู้/.test(s)?null:undefined}],
   done:blowDone},
 'f:size':{steps:[
   {k:'bal',ask:()=>L('s_bal'),ex:'1000',chips:()=>[100,500,1000,5000].map(n=>C('x',{set:n},{x:usd(n)})),parse:numIn(1,1e8)},
   {k:'sym',ask:()=>L('b_sym'),chips:()=>[C('x',{set:'XAUUSD'},{x:LG()==='th'?'ทอง (XAUUSD)':'Gold (XAUUSD)'}),C('x',{set:'EURUSD'},{x:'EURUSD'}),C('x',{set:'USDJPY'},{x:'USDJPY'}),C('b_oth',{set:'OTHER'})],parse:symParse},
   {k:'stop',ask:()=>SYM[S.sl.sym||'OTHER'].g?L('b_stop_g'):L('b_stop'),ex:'30',chips:()=>stopChips().filter(c=>c.v.set!==0),parse:numIn(0.1,5000)},
   {k:'risk',rng:[0.01,100],ask:()=>L('s_risk'),ex:'1',chips:()=>[0.5,1,2].map(n=>C('x',{set:n},{x:n+'%'})),parse:riskParse}],
   done:sizeDone},
 'f:prop':{steps:[
   {k:'wr',ask:()=>L('p_wr'),ex:'45',chips:()=>[40,50,60].map(n=>C('x',{set:n},{x:n+'%'})),parse:numIn(1,99,1)},
   {k:'rr',rng:[0.1,20],ask:()=>L('p_rr'),ex:'1.5',chips:()=>[1,1.5,2].map(n=>C('x',{set:n},{x:'1:'+n})),parse:s=>{if(/%/.test(s))return undefined;const x=extract(s);return x.rr||numIn(0.1,20)(s);}},
   {k:'risk',rng:[0.01,100],ask:()=>L('p_risk'),ex:'1',chips:()=>[0.5,1,2].map(n=>C('x',{set:n},{x:n+'%'})),parse:riskParse},
   {k:'acct',when:()=>S.sl.risk&&S.sl.risk.usd,rng:()=>[Math.max(100,S.sl.risk.usd),1e7],ask:()=>L('p_acct'),ex:'10000',chips:()=>[5000,10000,25000,100000].filter(n=>n>=S.sl.risk.usd).map(n=>C('x',{set:n},{x:usd(n)})),parse:s=>{const n=numIn(100,1e7)(s);return n!==undefined&&n>=S.sl.risk.usd?n:undefined;}}],
   done:propDone}};
function stopChips(){const g=SYM[S.sl.sym||'OTHER'].g;return(g?[3,5,10]:[20,50,100]).map(n=>C('x',{set:n},{x:g?'$'+n:n+(LG()==='th'?' จุด':' pips')})).concat([C('b_nostop',{set:0})]);}
function startFlow(id,x,pre){
  S.flow=id;S.step=0;S.sl={};S.ord=[];S.miss=0;S.fmiss=0;x=x||{};
  const keys=FLOWS[id].steps.map(s=>s.k);for(const k of keys)if(x[k]!==undefined)setSl(k,x[k]);
  turn(pre||[]);}
/* answers are kept in the order given, so "back" and "actually 5000" know which one to change */
function setSl(k,v){S.sl[k]=v;S.ord=(S.ord||[]).filter(z=>z!==k);S.ord.push(k);}
function nextStep(){S.step++;turn([]);}
/* ask the next missing number, or finish */
function turn(pre){const f=FLOWS[S.flow];
  while(S.step<f.steps.length&&(S.sl[f.steps[S.step].k]!==undefined||(f.steps[S.step].when&&!f.steps[S.step].when())))S.step++;
  if(S.step>=f.steps.length){const fl=S.flow,sl=Object.assign({},S.sl);S.last={flow:fl,sl:Object.assign({},sl),ord:(S.ord||[]).slice()};S.flow=null;save();f.done(sl,fl);return;}
  const st=f.steps[S.step];save();say(()=>pre.concat([P(st.ask())]),()=>st.chips().concat([C('m_menu','menu')]));}
function endFlow(){S.flow=null;S.step=0;save();}

/* ----- the answers ----- */
let LAST=null;   /* what the last check found, for its hand-off chips */
function claimDone(sl){sayFn(()=>{
  const wr=sl.wr==null?67:sl.wr,p=wr/100,out=[],rr=sl.rr,be=rr?1/(1+rr):null;
  let lo=null,hi=null;
  if(sl.n){[lo,hi]=wil(p,sl.n);
    out.push(P(L('c_r1',{n:num(sl.n),wr:pc(wr),lo:pct(lo),hi:pct(hi)}))+fig(rangeSvg(p,lo,hi,be),be!==null?L('c_fig',{wr:pc(wr),lo:pct(lo),hi:pct(hi),be:pct(be)}):L('c_fig_nb',{wr:pc(wr),lo:pct(lo),hi:pct(hi)}),
      [[L('w_wr'),pc(wr)],['95%',pct(lo)+' – '+pct(hi)]].concat(be!==null?[[LG()==='th'?'จุดเท่าทุน':'Break-even',pct(be)]]:[]).concat([[L('w_n'),num(sl.n)]])));
    if(sl.n<=60)out.push(P(L('c_coin',{n:num(sl.n),wr:pc(wr),coin:pct(coinTail(sl.n,Math.ceil(p*sl.n-1e-9)))})));}
  else out.push(P(L('c_r1x',{wr:pc(wr),coin:pct(coinTail(10,Math.ceil(p*10-1e-9)))})));
  if(be!==null){let t=L('c_be',{be:pct(be)});if(be>=p)t+=' '+L('c_be_neg');else if(lo!==null)t+=' '+(lo>be?L('c_be_ok',{lo:pct(lo)}):L('c_be_bad',{lo:pct(lo)}));out.push(P(t));}
  else out.push(P(L('c_nor')));
  if(wr>=85)out.push(P(L('c_hi')));
  if(sl.sh!=='all')out.push(P(L('c_pay')));
  LAST={k:'claim',wr,rr:rr||1,n:sl.n||30,lo:lo!==null?r1(lo*100):null};
  const ch=[C('c_go','go:claim',{main:1})];if(lo!==null&&lo<p)ch.push(C('c_go_lo','go:claim_lo',{p:{lo:pct(lo)}}));
  ch.push(C('c_again','f:claim'),C('m_menu','menu'));
  return[out,ch];});}
function blowDone(sl){sayFn(()=>{
  const sy=SYM[sl.sym||'OTHER'],bal=sl.bal||1000,lot=sl.lot||0.1,out=[],symN=sl.sym&&sl.sym!=='OTHER'?sl.sym:(LG()==='th'?'คู่เงินนี้':'this pair');
  const dist=v=>sy.g?'$'+num(r2(v)):num(Math.round(v))+(LG()==='th'?' จุด':' pips');
  let rp;
  if(!sl.stop){const d=bal/(lot*sy.v);rp=100;out.push(P(L('b_ns',{d:dist(d),sym:symN,day:dist(sy.day)})));}
  else{const loss=lot*sl.stop*sy.v;rp=loss/bal*100;
    out.push(P(L('b_risk',{loss:usd(loss),rp:pc(r2(rp))}))+fig(gaugeSvg(rp),L('b_fig',{rp:pc(r2(rp))}),[[L('w_risk'),pc(r2(rp))],[LG()==='th'?'เสียต่อไม้':'Loss per trade',usd(loss)]]));
    out.push(P(rp<=1?L('b_g1'):rp<=2?L('b_g2'):L('b_g3')));
    const r=rp/100;if(r>=0.5)out.push(P(L('b_k1')));else{const k=Math.ceil(Math.log(0.5)/Math.log(1-r));out.push(P(rp<=2?L('b_k_s',{k}):L('b_k',{k,p:pct(streakP(k,200,0.5))})));}}
  if(sl.add==='y'||sl.add==='e')out.push(P(L('b_add_t',{lot:num(lot),lot3:num(r2(lot*3))})));
  /* one verdict that fits all the answers: no stop, then adding, then size; a small size with no adding points at the edge or at trades that broke the plan */
  const added=sl.add==='y'||sl.add==='e',how=sl.how;let edge=false;
  if(!sl.stop)out.push(P(L('b_v_ns')));
  else if(added){out.push(P(L(rp>2?'b_v_add_big':'b_v_add')));if(how==='s'&&rp<=2){out.push(P(L('b_also_edge')));edge=true;}}
  else if(rp>2){out.push(P(L('b_v_size')));if(how==='s'){out.push(P(L('b_also_edge')));edge=true;}}
  else{edge=how!=='f';out.push(P(how==='s'?L('b_v_edge'):how==='f'?L('b_v_odd',{rp:pc(r2(rp))}):L('b_v_unk')));}
  const safe=sl.stop?bal*0.01/(sl.stop*sy.v):null;
  LAST={k:'blow',rp:Math.min(100,Math.max(0.1,r2(rp))),safe,bal,sym:sl.sym,stop:sl.stop,lot,add:sl.add};
  const ch=[];
  if(edge)ch.push(C('b_edge_c','card:edge',{main:1}));
  if(sl.stop)ch.push(C('b_go','go:blow',{main:!edge}));
  if(sl.add==='y'||sl.add==='e')ch.push(C('b_go_x','go:grid',{main:!sl.stop}));
  if(!sl.stop)ch.push(C('b_go_ns','go:nostop',{main:1}));
  if(safe&&rp>1)ch.push(C('b_safe_c','go:safe'));
  ch.push(C('m_menu','menu'));
  return[out,ch];});}
function sizeDone(sl){sayFn(()=>{
  const sy=SYM[sl.sym||'OTHER'],bal=sl.bal||1000,risk=sl.risk==null?1:sl.risk.usd?r2(Math.min(100,sl.risk.usd/bal*100)):sl.risk,stop=sl.stop||(sy.g?5:30),loss=bal*risk/100,lot=loss/(stop*sy.v);
  const symN=sl.sym&&sl.sym!=='OTHER'?sl.sym:(LG()==='th'?'คู่เงินนี้':'this pair'),st=sy.g?'$'+num(stop):num(stop)+(LG()==='th'?' จุด':' pips');
  const out=[P(L('s_res',{rp:pc(risk),bal:usd(bal),loss:usd(loss),stop:st,sym:symN,lot:lot>=0.01?num(Math.floor(lot*100)/100):'0.01'}))];
  if(lot<0.01)out.push(P(L('s_min',{rp2:pc(r2(0.01*stop*sy.v/bal*100))})));
  out.push(P(L('s_note')));
  LAST={k:'size',risk};
  return[out,[C('b_go','go:size',{main:1}),C('s_again','f:size'),C('m_menu','menu')]];});}
function propDone(sl){sayFn(()=>{
  const wr=sl.wr==null?45:sl.wr,rr=sl.rr==null?1.5:sl.rr,risk=sl.risk==null?1:sl.risk.usd?r2(Math.min(100,sl.risk.usd/(sl.acct||10000)*100)):sl.risk,pass=propPass(wr,rr,risk),e=wr/100*rr-(1-wr/100);
  const out=[P(L('p_res',{pass:pct(pass)}))+fig(splitSvg(pass),L('p_fig',{pass:pct(pass),fail:pct(1-pass)}),[[LG()==='th'?'ผ่าน':'Passed',pct(pass)],[LG()==='th'?'ตก':'Failed',pct(1-pass)]])];
  out.push(P(e<=0?L('p_neg'):L('p_exp',{e:(e>0?'+':'')+r2(e)+'R',more:''})));
  out.push(P(risk>=5?L('p_big',{r:pc(risk)}):L('p_tip')));
  LAST={k:'prop',wr,rr,risk};
  const lo=r2(Math.max(0.25,risk/2)),hi=r2(Math.min(10,risk*2));
  return[out,[C('p_lo','go:prop_lo',{p:{r:lo+'%'}})].concat(hi>risk?[C('p_hi','go:prop_hi',{p:{r:hi+'%'}})]:[]).concat([C('p_go','go:prop',{main:1}),C('card:propbiz','card:propbiz',{x:LG()==='th'?'ทำไมคนส่วนใหญ่สอบตก':'Why most traders fail'}),C('m_menu','menu')])];});}
const GO={
  claim:()=>LAST&&toCalc({wr:LAST.wr,rr:LAST.rr,risk:1,n:Math.min(1000,Math.max(5,LAST.n))},{wr:1,rr:1,risk:1,n:1},true,['risk']),
  claim_lo:()=>LAST&&toCalc({wr:LAST.lo,rr:LAST.rr,risk:1,n:Math.min(1000,Math.max(5,LAST.n))},{wr:1,rr:1,risk:1,n:1},true,['risk']),
  blow:()=>LAST&&toCalc({risk:LAST.rp},{risk:1},false),
  safe:()=>{if(!LAST||!LAST.safe)return;const l=LAST.safe;push('b',dual(()=>P(L('b_safe',{lot:l>=0.01?num(Math.floor(l*100)/100):'0.01'}))));setChips([C('b_go','go:blow',{main:1}),C('m_menu','menu')]);},
  grid:()=>toExpert('grid',LAST&&LAST.lot),nostop:()=>toExpert('nostop',LAST&&LAST.lot),
  size:()=>LAST&&toCalc({risk:LAST.risk},{risk:1},false),
  prop:()=>LAST&&toCalc({wr:LAST.wr,rr:LAST.rr,risk:LAST.risk},{wr:1,rr:1,risk:1},false),
  prop_lo:()=>{if(!LAST)return;propDone({wr:LAST.wr,rr:LAST.rr,risk:r2(Math.max(0.25,LAST.risk/2))});},
  prop_hi:()=>{if(!LAST)return;propDone({wr:LAST.wr,rr:LAST.rr,risk:r2(Math.min(10,LAST.risk*2))});},
  half:()=>{const s=A.PLAY.state();toCalc({risk:r2(Math.max(0.1,s.risk/2))},Object.assign(A.PLAY.touched(),{risk:1}),null);},
  worst:()=>{const s=A.PLAY.state(),lo=wil(s.wr/100,s.n)[0];toCalc({wr:r1(Math.max(5,lo*100))},Object.assign(A.PLAY.touched(),{wr:1}),null);},
  back:()=>fold(),
  check:()=>{const now=snapNow();if(now)followUp(S.snap||now,now);}};

/* ================= hand-offs ================= */
function hideGate(){const g=$('gate');if(g&&!g.hidden&&A.closeGateQuiet)A.closeGateQuiet();}
function snapNow(){try{const s=A.PLAY.state(),a=A.PLAY.analysis();return{wr:s.wr,rr:s.rr,risk:s.risk,n:s.n,ruin:a?a.ruinP:null};}catch(e){return null;}}
function toCalc(vals,touched,other,guess){
  hideGate();if(root.dataset.mode!=='play')A.setMode('play',true);
  if(vals){if(other!==null&&other!==undefined)A.PLAY.setOther(!!other);A.PLAY.setState(vals,touched);}
  /* say what came from the chat, and which values were only a guess */
  if(A.PLAY.handoff)A.PLAY.handoff(vals?Object.keys(vals):null,guess);
  A.PLAY.render();fold(true);setChips([C('f_check','go:check',{main:1}),C('m_menu','menu')]);
  setTimeout(()=>{S.snap=snapNow();save();barText();
    const ho=$('handoff'),h=(ho&&!ho.hidden&&ho)||$('verdict-card')||$('inputs');if(h){h.scrollIntoView({block:'start',behavior:'auto'});const t=h.querySelector('h2,h3')||h;if(!t.hasAttribute('tabindex'))t.tabIndex=-1;t.focus({preventScroll:true});}
    setTimeout(()=>status(L('folded')),400);},120);}
function toExpert(type,lot){
  hideGate();fold(true);
  if(type&&window.__jnExpert){window.__jnExpert(type);
    if(lot){const set=()=>{const g=$('g-lot');if(!g)return;g.value=String(lot);g.dispatchEvent(new Event('input',{bubbles:true}));g.dispatchEvent(new Event('change',{bubbles:true}));};
      const tryIt=(n)=>{if(A.DESK&&$('g-lot'))set();else if(n<40)setTimeout(()=>tryIt(n+1),150);};setTimeout(()=>tryIt(0),200);}}
  else A.setMode('desk',true);}
function openApp(){
  setSt('off');store.set('jn_home','app');
  if(!A.gateDone()&&A.openGate){A.openGate(true);}else{A.PLAY.render();}
  window.scrollTo(0,0);}
function feedback(){
  fold(true);if(window.__fbOpen){window.__fbOpen({from:'chat'});const m=$('fb-msg');if(m&&lastMiss&&!m.value)m.value=lastMiss;}}

/* ================= states: full, side, bar, off ================= */
const wide=()=>matchMedia('(min-width:1240px)').matches;
function setSt(st){
  S.st=st;el.dataset.st=st;
  root.classList.toggle('cx-full',st==='full');root.classList.toggle('cx-bar',st==='bar');root.classList.toggle('cx-side',st==='side');root.classList.toggle('cx-on',st!=='off');
  bar.setAttribute('aria-expanded',String(st==='full'||st==='side'));
  $('cx-min').hidden=st==='full'&&!A.appSeen();
  if(st==='full')store.set('jn_home','chat');else if(st==='bar'||st==='side')store.set('jn_home','calc');
  if(A.syncInert)A.syncInert();
  fitVV();barText();}
/* fold: the chat steps aside for the app (docked on wide screens, a bar otherwise) */
function fold(handoff){if(handoff)A.markAppSeen();setSt(wide()&&handoff?'side':'bar');}
let greeted=false;
function expand(){
  setSt(wide()&&A.appSeen()?'side':'full');
  if(!greeted){greeted=true;greet(false);}
  const now=snapNow();if(now&&S.snap&&root.dataset.mode==='play')followUp(S.snap,now);
  /* focus goes to the replies (never the text box, which would open the phone keyboard); if none yet, it waits on the conversation */
  setTimeout(()=>{scrollEnd(true);const f=chipsEl.querySelector('button');if(f)f.focus({preventScroll:true});else{sc.focus({preventScroll:true});holdFocus=true;}},60);}
bar.addEventListener('click',()=>{if(S.st==='bar')expand();else fold(false);});
$('cx-min').addEventListener('click',()=>{fold(false);bar.focus({preventScroll:true});});
$('cx-app').addEventListener('click',openApp);
/* a new chat: stop any reply still typing, forget the answers given so far, greet again; the old chat can be brought back until the next tap */
let prev=null;
function newChat(msg,keep){
  turnId++;typ.hidden=true;busy=Promise.resolve();
  prev=keep&&LOG.some(m=>m.w==='u')?{log:LOG,s:JSON.parse(JSON.stringify({flow:S.flow,step:S.step,sl:S.sl,ord:S.ord,last:S.last,t2:S.t2,chips:S.chips,miss:S.miss,fmiss:S.fmiss,snap:S.snap}))}:null;
  LOG=[];log.innerHTML='';Object.assign(S,{flow:null,step:0,sl:{},ord:[],last:null,t2:0,chips:[],miss:0,fmiss:0,snap:null,seen:0});store.del(KEY);status(L(msg));
  say(()=>[P(L('hi')),P(L('hi2'))],()=>(prev?[C('undo','undo')]:[]).concat(MAIN()));}
function undoChat(){
  if(!prev)return;turnId++;typ.hidden=true;busy=Promise.resolve();
  LOG=prev.log;Object.assign(S,prev.s);prev=null;
  log.innerHTML=LOG.map(mHtml).join('');[...log.children].forEach((n,i)=>{n._m=LOG[i];});
  save();renderChips(true);scrollEnd(true);}
$('cx-new').addEventListener('click',()=>{newChat('newed',true);sc.focus({preventScroll:true});holdFocus=true;});
$('cx-clr').addEventListener('click',()=>newChat('cleared',false));
el.querySelectorAll('[data-cl]').forEach(b=>b.addEventListener('click',()=>A.setLang(b.dataset.cl,true)));
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!e.defaultPrevented&&(S.st==='full'||S.st==='side')&&A.appSeen()){e.preventDefault();fold(false);bar.focus({preventScroll:true});}});
function status(s){const n=$('cx-st');n.textContent='';setTimeout(()=>{n.textContent=s;},50);}

/* coming back after using the calculator: say what changed */
function followUp(a,b){
  if(b.ruin===null)return;
  const keys=['wr','rr','risk','n'].filter(k=>a[k]!==b[k]);
  const an=A.PLAY.analysis(),noedge=an&&an.E<=0,v=an&&an.v,tone=v==='bad'?'f_bad':v==='warn'?(b.ruin>0.05?'f_warn':'f_thin'):'f_ok';
  const msg=()=>keys.length&&a.ruin!==null?L('f_chg',{what:keys.map(k=>L('w_'+k)).join(', '),a:pct(a.ruin),b:pct(b.ruin)}):L('f_same',{ruin:pct(b.ruin),surv:pct(1-b.ruin),h:an&&an.H?an.H:200});
  S.snap=b;save();
  say(()=>[P(msg()+' '+L(noedge?'f_noedge':tone))],()=>[C('f_half','go:half',{main:b.ruin>0.05}),C('f_worst','go:worst'),C('f_back','go:back'),C('m_menu','menu')]);}

/* the bar shows the live result while the chat is folded */
function barText(){
  let s=L('bar');
  if((S.st==='bar'||S.st==='side')&&root.dataset.mode==='play'&&S.snap){try{const a=A.PLAY.analysis();if(a&&isFinite(a.ruinP))s=L('bar_res',{r:pct(a.ruinP)});}catch(e){}}
  $('cx-bt').textContent=s;bar.setAttribute('aria-label',s+'. '+L('bar_x'));}
let bt=null;document.addEventListener('input',e=>{if(S.st==='off'||el.contains(e.target))return;clearTimeout(bt);bt=setTimeout(barText,400);});

/* keep the full chat inside the visible area when the phone keyboard opens (iOS and Android Chrome shrink only the visual viewport) */
const vv=window.visualViewport;
function fitVV(){if(!vv||S.st!=='full'){el.style.removeProperty('--vvh');el.style.removeProperty('--vvt');return;}
  el.style.setProperty('--vvh',vv.height+'px');el.style.setProperty('--vvt',vv.offsetTop+'px');}
if(vv){let raf=0;const on=()=>{cancelAnimationFrame(raf);raf=requestAnimationFrame(()=>{fitVV();if(document.activeElement===q)scrollEnd(true);});};vv.addEventListener('resize',on);vv.addEventListener('scroll',on);}
addEventListener('resize',()=>{if(S.st==='side'&&!wide())setSt('bar');});

/* ================= start ================= */
function greet(fresh){
  if(fresh||!LOG.length){S.seen=0;say(()=>[P(L('hi')),P(L('hi2'))],()=>MAIN());return;}
  /* history kept: pick up where we left off; a long gap gets a short welcome back */
  const last=LOG[LOG.length-1].t||0;
  if(S.flow&&FLOWS[S.flow]){const st=FLOWS[S.flow].steps[S.step];renderChips(false);if(!S.chips.length&&st){const r=both(()=>st.chips().concat([C('m_menu','menu')]));setChips(mergeChips(r.en,r.th));}}
  else if(Date.now()-last>6*3600e3)say(()=>[P(L('back'))],()=>MAIN());
  else{if(!S.chips.length)S.chips=MAIN();renderChips(false);}}
window.__chatLang=paintText;
window.JNChat={open:()=>{if(S.st!=='full'&&S.st!=='side')expand();},fold:()=>fold(false),state:()=>S.st,ask:t=>{push('u',P(t));heard(t);},score:s=>score(clean(s)),extract:s=>extract(clean(s)),clean};
paintText();
const boot=window.__jnChatBoot;
if(boot==='full'){greeted=true;setSt('full');greet(false);setTimeout(()=>{const f=chipsEl.querySelector('button');if(f&&!matchMedia('(pointer:coarse)').matches)f.focus({preventScroll:true});},50);}
else if(boot==='bar'){greeted=true;greet(false);setSt('bar');}
else setSt('off');
scrollEnd(true);
root.classList.remove('chat-wait');
})();
