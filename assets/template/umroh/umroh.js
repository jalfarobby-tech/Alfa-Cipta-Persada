(()=>{
// ganti rincian paket sesuai tanggal yang dipilih
const r=[...document.querySelectorAll('input[name=paket]')],p=[...document.querySelectorAll('.rinci')];
const pilih=()=>{const v=r.find(x=>x.checked).value;p.forEach(e=>e.hidden=e.dataset.i!==v)};
r.forEach(x=>x.addEventListener('change',pilih));pilih();
})();
