const data={2:[['HIMO (reproduced)','0.6344 ± 0.0063','3.2689 ± 0.0970','4.3892 ± 0.0276','12.3257 ± 0.1191','1.7134 ± 0.1938'],['Planner-only (Stage 4)','0.6514 ± 0.0063','3.0425 ± 0.0761','4.3022 ± 0.0215','11.8979 ± 0.1801','1.3729 ± 0.1290'],['RAMP (final)','0.6988 ± 0.0044','1.7005 ± 0.0468','3.9863 ± 0.0287','11.8009 ± 0.0964','1.5911 ± 0.1317']],3:[['HIMO (reproduced)','0.5922 ± 0.0122','2.9835 ± 0.1715','4.2717 ± 0.0293','10.1687 ± 0.1879','1.4884 ± 0.0873'],['Planner-only (Stage 4)','0.5931 ± 0.0118','2.6908 ± 0.1032','4.3230 ± 0.0210','10.7463 ± 0.1728','1.1962 ± 0.0623'],['RAMP (final)','0.6269 ± 0.0137','1.8244 ± 0.0624','3.9760 ± 0.0285','9.5710 ± 0.1634','1.4998 ± 0.0779']]};
function select(button,group){document.querySelectorAll(group).forEach(b=>{b.classList.toggle('selected',b===button);b.setAttribute('aria-pressed',String(b===button));});}
function table(setting){document.querySelector('#scores').innerHTML=data[setting].map((r,i)=>`<tr class="${i===2?'final':''}">${r.map((v,j)=>j===0?`<th scope="row">${v}</th>`:`<td>${v}</td>`).join('')}</tr>`).join('');}
document.querySelectorAll('[data-setting]').forEach(b=>b.onclick=()=>{select(b,'[data-setting]');table(b.dataset.setting);});table(2);
const video=document.querySelector('#comparison');
document.querySelector('#restart').onclick=()=>{video.pause();video.currentTime=0;};

document.querySelectorAll('video').forEach(player=>player.addEventListener('play',()=>document.querySelectorAll('video').forEach(other=>{if(other!==player)other.pause();})));
