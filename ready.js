/* Only show the flight when input and the catalog are connected. */
if(window.flightStarted&&window.Atlas&&window.Market){
 document.body.classList.add('ready');
 document.getElementById('startup').hidden=true;
}else{
 document.getElementById('startupText').textContent='Не удалось загрузить ангар или каталог.';
 document.querySelector('#startup .slow').style.opacity=1;
}
