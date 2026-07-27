// NAVIGATION TOGGLE
const navToggle = document.querySelector('.nav-toggle');
const mainMenu = document.querySelector('.main-menu');
const siteSearch = document.querySelector('.site-search');
const searchToggle = document.querySelector('.search-toggle');

if (navToggle && mainMenu) {
  navToggle.addEventListener('click', () => {
    const open = mainMenu.classList.toggle('open');
    navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
  });
}
if (searchToggle && siteSearch) {
  searchToggle.addEventListener('click', e => {
    e.stopPropagation();
    siteSearch.style.display = (siteSearch.style.display === 'block') ? 'none' : 'block';
    if(siteSearch.style.display === 'block') {
      siteSearch.querySelector('input').focus();
    }
  });
  document.body.addEventListener('click', e => {
    if (siteSearch.style.display === 'block' && !siteSearch.contains(e.target) && !searchToggle.contains(e.target)) {
      siteSearch.style.display = 'none';
    }
  });
}
// SUBMENU Toggle on mobile and a11y
const submenus = document.querySelectorAll('.has-submenu > button');
submenus.forEach(btn => {
  btn.addEventListener('click', e => {
    const ul = btn.nextElementSibling;
    const expanded = btn.getAttribute('aria-expanded') === 'true';
    btn.setAttribute('aria-expanded', !expanded);
    ul.style.display = expanded ? 'none':'block';
  });
});

// TEXT RESIZE
const resizeBtns = document.querySelectorAll('.resize-btn');
resizeBtns.forEach(btn => {
  btn.addEventListener('click', function(){
    resizeBtns.forEach(b=>b.classList.remove('active'));
    this.classList.add('active');
    const delta = parseInt(this.dataset.size,10);
    document.documentElement.style.fontSize = `${16 + delta*2}px`;
  })
});

// SCROLL-TRIGGERED SECTION FADE-INS
const fades = document.querySelectorAll('.fadein, .fadein-up');
if('IntersectionObserver' in window) {
  const io = new IntersectionObserver((entries,obs) => {
    entries.forEach(entry=>{
      if(entry.isIntersecting) {
        entry.target.classList.add('visible');
        io.unobserve(entry.target);
      }
    })
  }, { threshold: 0.3 });
  fades.forEach(f => io.observe(f));
} else { fades.forEach(f=>f.classList.add('visible')); }

// SMOOTHSCROLL for anchor links
const allLinks = document.querySelectorAll('a[href^="#"]:not([href="#"]):not([href="#0"])');
allLinks.forEach(link => {
  link.addEventListener('click', function(e) {
    const href = this.getAttribute('href');
    const target = document.querySelector(href);
    if(target) {
      e.preventDefault();
      target.scrollIntoView({behavior:'smooth'});
      target.setAttribute('tabindex','-1');
      target.focus({preventScroll:true});
    }
  });
});

// FAQ ACCORDION
const faqBtns = document.querySelectorAll('.faq-question');
faqBtns.forEach(btn => {
  btn.addEventListener('click', function(){
    const parent = btn.closest('.faq-item');
    const wasOpen = btn.getAttribute('aria-expanded') === 'true';
    document.querySelectorAll('.faq-item').forEach(it => {
      it.classList.remove('expanded');
      it.querySelector('.faq-question').setAttribute('aria-expanded','false');
      it.querySelector('.faq-answer').setAttribute('aria-hidden','true');
    });
    if(!wasOpen) {
      parent.classList.add('expanded');
      btn.setAttribute('aria-expanded','true');
      parent.querySelector('.faq-answer').setAttribute('aria-hidden','false');
    }
  });
});

// TESTIMONIAL CAROUSEL (with accessible controls)
(function(){
  const carousel = document.querySelector('.testimonial-carousel');
  if(!carousel) return;
  const items = carousel.querySelectorAll('.testimonial-item');
  const prev = carousel.querySelector('.carousel-control.prev');
  const next = carousel.querySelector('.carousel-control.next');
  const indicators = carousel.querySelectorAll('.carousel-indicators button');
  let idx = 0;
  function setActive(i, focus) {
    items.forEach(it=>it.classList.remove('active'));
    indicators.forEach((b,j)=>{b.setAttribute('aria-current',j===i?'true':'false');});
    items[i].classList.add('active');
    if(focus) items[i].focus();
    idx = i;
  }
  setActive(0);
  prev.addEventListener('click',()=>setActive((idx-1+items.length)%items.length));
  next.addEventListener('click',()=>setActive((idx+1)%items.length));
  indicators.forEach((b,i)=>b.addEventListener('click',()=>setActive(i)));
  carousel.addEventListener('keydown',e=>{
    if(e.key==='ArrowRight') next.click();
    if(e.key==='ArrowLeft') prev.click();
  });
})();

// BOOKING FORM FEEDBACK (Mock)
document.querySelector('.booking-form')?.addEventListener('submit',function(e){
  e.preventDefault();
  const feedback = this.querySelector('.booking-feedback');
  feedback.textContent = 'Booking received. Thank you! We will contact you soon.';
  feedback.style.display = 'block';
  setTimeout(()=>{feedback.style.display='none';},4200);
  this.reset();
});

// CONTACT FORM FEEDBACK (Mock)
document.querySelector('.contact-form')?.addEventListener('submit',function(e){
  e.preventDefault();
  const feedback = this.querySelector('.contact-feedback');
  feedback.textContent = 'Thank you for reaching out! We will get back to you shortly.';
  feedback.style.display = 'block';
  setTimeout(()=>{feedback.style.display='none';},4400);
  this.reset();
});

// CHATBOT WIDGET
(function(){
  const widget=document.getElementById('chatbot-widget');
  if(!widget) return;
  let open=false;
  const toggle=widget.querySelector('#chatbot-toggle');
  const panel=widget.querySelector('#chatbot-panel');
  const close=widget.querySelector('#chatbot-close');
  const form=widget.querySelector('#chatbot-form');
  const input=widget.querySelector('#chatbot-input');
  const companyId = widget.getAttribute('data-companyid');
  const endpoint = widget.getAttribute('data-endpoint');
  function setOpen(v){
    open=!!v;
    widget.classList.toggle('open',open);
    panel.setAttribute('aria-hidden', !open);
    if(open){input && input.focus();}
  }
  toggle.addEventListener('click',()=>setOpen(!open));
  close.addEventListener('click',()=>setOpen(false));
  form.addEventListener('submit',async function(e){
    e.preventDefault();
    const text=input.value.trim();
    if(!text) return;
    appendMsg('user',text);
    input.value='';
    try{
      const resp=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({message:text,companyId:companyId})});
      if(!resp.ok) throw new Error('Bad response');
      const data=await resp.json();
      appendMsg('bot',data.reply||'Sorry, no reply.');
    }catch(err){
      appendMsg('bot','Sorry, the chatbot is currently unavailable.');
    }
  });
  function appendMsg(type,msg){
    const messages=widget.querySelector('.chatbot-messages');
    const div=document.createElement('div');
    div.className='chatbot-message '+type;
    div.innerHTML=msg.replace(/\n/g,'<br>');
    messages.appendChild(div);
    messages.scrollTop=messages.scrollHeight;
  }
})();
