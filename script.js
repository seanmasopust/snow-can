const menu=document.querySelector('.menu-toggle'),nav=document.querySelector('#navigation');
menu.addEventListener('click',()=>{const open=menu.getAttribute('aria-expanded')!=='true';menu.setAttribute('aria-expanded',String(open));nav.classList.toggle('open',open);});
nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{menu.setAttribute('aria-expanded','false');nav.classList.remove('open');}));
const dialog=document.querySelector('#lightbox'),large=document.querySelector('#large-photo');
document.querySelectorAll('[data-photo]').forEach(b=>b.addEventListener('click',()=>{large.className='photo '+b.dataset.photo;large.setAttribute('aria-label',b.getAttribute('aria-label').replace('View sample ','Sample '));dialog.showModal();}));
dialog.querySelector('.close').addEventListener('click',()=>dialog.close());dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});document.getElementById('year').textContent=new Date().getFullYear();
