const raceRound = new URLSearchParams(location.search).get('tur') || 'final';
const raceApi = '/.netlify/functions/results?tur=' + encodeURIComponent(raceRound);
const pendingKey = 'rahat-pending-' + raceRound;
const raceStatus = document.getElementById('race-result');
let pending = JSON.parse(localStorage.getItem(pendingKey) || 'null');
let sending = false;
function raceFinish(name) {
  if (!pending) {
    let device = localStorage.getItem('rahat-race-device') || crypto.randomUUID();
    localStorage.setItem('rahat-race-device', device);
    pending = {name, device};
    localStorage.setItem(pendingKey, JSON.stringify(pending));
  }
  sendFinish();
}
async function sendFinish() {
  if (sending || !pending) return;
  sending = true;
  raceStatus.textContent = 'Bitişin kaydediliyor…';
  try {
    const response = await fetch(raceApi, {method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(pending)});
    if (!response.ok) throw Error();
    const {rank} = await response.json();
    raceStatus.textContent = 'Bu turdaki ilk bitiş sıran: ' + rank;
    localStorage.removeItem(pendingKey);
    pending = null;
  } catch {
    raceStatus.textContent = 'Sonuç henüz kaydedilmedi. Bağlantı bekleniyor…';
    setTimeout(sendFinish, 4000);
  } finally {sending = false;}
}
if (pending) sendFinish();
