(()=>{
      const dialog=document.getElementById('donateDialog'),input=dialog.querySelector('input'),pay=dialog.querySelector('#donatePay');
      const buttons=dialog.querySelectorAll('[data-stars]');
      function display(){
        buttons.forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.stars===input.valueAsNumber)));
        pay.textContent=input.validity.valid?'Оплатить '+input.valueAsNumber.toLocaleString('ru-RU')+' ★':'Введите от 1 до 2 500 ★';
        if(!input.validity.valid)dialog.querySelector('output').textContent='—';
      }
      buttons.forEach(b=>b.addEventListener('click',()=>{
        if(input.disabled)return;
        input.value=b.dataset.stars;
        input.dispatchEvent(new Event('input',{bubbles:true}));
      }));
      input.addEventListener('input',()=>{dialog.querySelector('#donateStatus').textContent='';queueMicrotask(display)});
      dialog.addEventListener('toggle',display);
      display();
    })();
