(()=>{
  const panel=document.getElementById('drivePanel');
  function openDrive(preview){
    if(panel.open || (preview && !CasinoApp.isFounder()))return;
    const frame=document.createElement('iframe');
    frame.title='JTA 7';
    if(preview)frame.dataset.preview='true';
    frame.src='drive.html?v=4';
    panel.append(frame);
    panel.showModal();
    frame.focus();
  }
  document.getElementById('driveReplay').onclick=()=>openDrive(true);
  panel.onclose=()=>panel.replaceChildren();
})();
