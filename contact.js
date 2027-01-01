(() => {
  const $ = s => document.querySelector(s);
  const form=$('#enquiry'), topic=$('#topic'), message=$('#message'), status=$('#status'), offer=$('#offer'), copy=$('#copy'), fallback=$('#fallback'), send=$('#send'), subject=$('#subject');
  const key=new URLSearchParams(location.search).get('topic');
  const current=()=>topic.selectedOptions[0].textContent;
  let previous='',sending=false;
  function setTopic(){
    const text=topic.value==='general'?'':current();
    if(!subject.value.trim()||subject.value===previous)subject.value=text;
    previous=text;
    message.placeholder=({careers:'What interests you, and when could you start?',idea:'What task would you like us to make easier?',general:'What would you like to discuss?',pricing:'Which features matter most? Include a target budget and date if you have them.'})[topic.value]||'What should the software do? Tell us who will use it and which tools you use today.';
  }
  function preselect(){
    if(Array.from(topic.options).some(o=>o.value===key))topic.value=key;
    previous='';setTopic();
  }
  topic.addEventListener('change',setTopic);
  preselect();
  function validate(){
    message.setCustomValidity(message.value.trim()?'':'Please enter your message.');
    const phone=$('#phone'),validPhone=!phone.value.trim()||(/^[+\d\s().-]+$/.test(phone.value)&&/^\d{7,15}$/.test(phone.value.replace(/\D/g,'')));
    phone.setCustomValidity(validPhone?'':'Please check your phone number.');
    return form.reportValidity();
  }
  function payload(){
    const val=s=>$(s).value.trim();
    const parts=['Topic • '+current()];
    if(val('#company'))parts.push('Company • '+val('#company'));
    if(val('#phone'))parts.push('Phone • '+val('#phone'));
    return {name:val('#name'),email:val('#email'),subject:val('#subject'),message:val('#message')+'\n\n'+parts.join('\n')};
  }
  const text=d=>d.subject+'\n\n'+d.message+'\n\n'+d.name+'\n'+d.email;
  function showDraft(d){
    const url='mailto:info@jptechnologiesindia.com?subject='+encodeURIComponent(d.subject)+'&body='+encodeURIComponent(text(d));
    $('#draft').href=url;$('#draft').hidden=url.length>1900;offer.hidden=false;
  }
  copy.addEventListener('click',async()=>{
    if(!validate()||sending)return;
    const d=payload();
    showDraft(d);
    status.classList.remove('error');
    try{
      await navigator.clipboard.writeText(text(d));
      status.textContent='Message copied. Paste it into your email app.';
    } catch(err) {
      fallback.hidden=false;fallback.value=text(d);fallback.focus();fallback.select();
      status.textContent='Copy the selected text below to use it in your email app.';
    }
  });
  form.addEventListener('input',event=>{
    event.target.setCustomValidity('');
    if(sending)return;
    status.textContent='';status.classList.remove('error');offer.hidden=true;fallback.hidden=true;
  });
  form.addEventListener('submit',async event=>{
    event.preventDefault();
    if(sending||!validate())return;
    const d=payload();
    const data=new FormData();
    // These are the public web form settings. The four fields match JP's existing template.
    const fields={service_id:'service_9vceqyi',template_id:'template_htlml27',user_id:'z4GdcI52DzZ17ZnpC',...d};
    Object.entries(fields).forEach(([k,v])=>data.append(k,v));
    const abort=new AbortController(),timeout=setTimeout(()=>abort.abort(),18000);
    sending=true;
    form.setAttribute('aria-busy','true');
    const controls=Array.from(form.elements);
    controls.forEach(el=>el.disabled=true);
    send.textContent='Sending…';status.textContent='';status.classList.remove('error');offer.hidden=true;fallback.hidden=true;
    try{
      const response=await fetch('https://api.emailjs.com/api/v1.0/email/send-form',{method:'POST',body:data,signal:abort.signal});
      if(!response.ok)throw new Error('Message not accepted');
      form.reset();preselect();
      status.textContent='Thank you. Your enquiry has been sent to JP Technologies.';
    }catch(err){
      status.classList.add('error');
      status.textContent='We couldn’t confirm delivery. Your message is still here. Try again or copy it into an email.';
      showDraft(d);
    }finally{
      clearTimeout(timeout);
      controls.forEach(el=>el.disabled=false);
      sending=false;send.textContent='Send message';form.removeAttribute('aria-busy');
    }
  });
  send.disabled=false;
})();

// Keep the office address and direct link available even when offline.
(() => {
  const button = document.getElementById('load-map');
  const frame = document.getElementById('office-embed');
  function openMap() {
    if (!frame.hidden) return;
    if (!navigator.onLine) {
      button.querySelector('span').textContent = 'Connect to the internet to load the map';
      return;
    }
    frame.src = frame.dataset.src;
    frame.hidden = false;
    button.hidden = true;
  }
  button.addEventListener('click', () => { openMap(); if (!frame.hidden) frame.focus(); });
  document.querySelector('a.locate').addEventListener('click', openMap);
})();
