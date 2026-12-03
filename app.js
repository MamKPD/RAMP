const data={2:[['HIMO (reproduced)','0.6344 ± 0.0063','3.2689 ± 0.0970','4.3892 ± 0.0276','12.3257 ± 0.1191','1.7134 ± 0.1938'],['Planner-only (Stage 4)','0.6514 ± 0.0063','3.0425 ± 0.0761','4.3022 ± 0.0215','11.8979 ± 0.1801','1.3729 ± 0.1290'],['RAMP (final)','0.6988 ± 0.0044','1.7005 ± 0.0468','3.9863 ± 0.0287','11.8009 ± 0.0964','1.5911 ± 0.1317']],3:[['HIMO (reproduced)','0.5922 ± 0.0122','2.9835 ± 0.1715','4.2717 ± 0.0293','10.1687 ± 0.1879','1.4884 ± 0.0873'],['Planner-only (Stage 4)','0.5931 ± 0.0118','2.6908 ± 0.1032','4.3230 ± 0.0210','10.7463 ± 0.1728','1.1962 ± 0.0623'],['RAMP (final)','0.6269 ± 0.0137','1.8244 ± 0.0624','3.9760 ± 0.0285','9.5710 ± 0.1634','1.4998 ± 0.0779']]};
function select(button,group){document.querySelectorAll(group).forEach(b=>{b.classList.toggle('selected',b===button);b.setAttribute('aria-pressed',String(b===button));});}
function table(setting){document.querySelector('#scores').innerHTML=data[setting].map((r,i)=>`<tr class="${i===2?'final':''}">${r.map((v,j)=>j===0?`<th scope="row">${v}</th>`:`<td>${v}</td>`).join('')}</tr>`).join('');}
document.querySelectorAll('[data-setting]').forEach(b=>b.onclick=()=>{select(b,'[data-setting]');table(b.dataset.setting);});table(2);
const video=document.querySelector('#comparison');
const comparisons={
  93:{frames:300,caption:'A guy picks up the teapot in his right hand and pours it into a mug. He then picks up the mug in his left hand and pours it into a washbasin.'},
  81:{frames:235,caption:'The individual washes the lemon with his left hand, turns off the faucet, picks up the plate with his right hand, and puts the lemon on the plate with his left hand.'},
  160:{frames:232,caption:'A person picks up an apple with his left hand, puts it in a bowl, and picks up a lemon with his right hand, putting it in the same bowl.'},
  105:{frames:300,caption:'A person picks up an apple with his right hand, smells it, and puts it on a plate. Then, he proceeds to do the same with a chili pepper.'}
};
document.querySelectorAll('[data-sample]').forEach(b=>b.onclick=()=>{
  const id=b.dataset.sample,item=comparisons[id];
  select(b,'[data-sample]');video.pause();video.poster=`assets/comparison${id}.jpg`;video.src=`assets/comparison${id}.mp4`;
  video.setAttribute('aria-label',`HIMO and RAMP comparison, Sample ${id}`);video.load();
  document.querySelector('#video-label').textContent=`Sample ${id} · ${item.frames} frames · 30 fps`;
  document.querySelector('#comparison-prompt').textContent=`Input text: ${item.caption}`;
  document.querySelector('#comparison-download').href=video.getAttribute('src');
});
document.querySelector('#restart').onclick=()=>{video.pause();video.currentTime=0;};

document.querySelectorAll('[data-gallery]').forEach(button=>button.onclick=()=>{select(button,'[data-gallery]');document.querySelectorAll('.gallery-card').forEach(card=>{card.hidden=button.dataset.gallery!=='all'&&button.dataset.gallery!==card.dataset.dataset;if(card.hidden)card.querySelector('video').pause();});});
const smoothPlayer=document.querySelector('#smoothing-video');
document.querySelectorAll('[data-processing]').forEach(button=>button.onclick=()=>{const t=smoothPlayer.currentTime,playing=!smoothPlayer.paused;select(button,'[data-processing]');smoothPlayer.pause();smoothPlayer.onloadedmetadata=()=>{smoothPlayer.currentTime=Math.min(t,Math.max(0,smoothPlayer.duration-.01));if(playing)smoothPlayer.play().catch(()=>{});};smoothPlayer.src=`assets/sample160_${button.dataset.processing}.mp4`;smoothPlayer.setAttribute('aria-label',button.dataset.processing==='raw'?'Raw RAMP Sample 160':'Temporally smoothed RAMP Sample 160, visualization post-processing');document.querySelector('#processing-label').textContent=button.dataset.processing==='raw'?'Raw output · unmodified generation':'Temporally smoothed for visualization · not raw model output';smoothPlayer.load();});
document.querySelectorAll('video').forEach(player=>player.addEventListener('play',()=>document.querySelectorAll('video').forEach(other=>{if(other!==player)other.pause();})));
