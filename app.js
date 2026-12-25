const defaults=[["04:30","Bangun tidur & merapikan tempat tidur"],["05:00","Jogging ringan"],["05:30","Pendinginan dan minum air"],["06:00","Mandi dan sikat gigi"],["06:20","Skincare pagi"],["07:00","Belajar / membaca"],["08:00","Merapikan kamar"],["09:00","Belajar skill baru"],["10:30","Waktu produktif"],["12:00","Makan siang dan istirahat"],["13:00","Belajar / menyelesaikan tugas"],["14:00","Me time"],["16:00","Mandi dan haircare bila perlu"],["18:00","Makan malam"],["19:00","Belajar ringan"],["19:30","Skincare malam & siapkan besok"],["20:00","Waktu santai / HP"],["21:00","Journaling"],["21:30","Tidur"]];
let tasks=JSON.parse(localStorage.getItem("annnaaTasks")||"null")||defaults.map((x,i)=>({id:i,time:x[0],name:x[1],done:false}));
const habits=["Jogging / gerak ringan","Minum air secara teratur","Belajar hal baru","Merapikan tempat tidur","Tidur tepat waktu"];
const cares=["Skincare pagi","Sikat gigi pagi dan malam","Pakai pelembap tubuh","Rawat rambut dengan lembut","Skincare malam"];
let habitDone=JSON.parse(localStorage.getItem("annnaaHabits")||"{}"),careDone=JSON.parse(localStorage.getItem("annnaaCare")||"{}");
const $=s=>document.querySelector(s);
function save(){localStorage.setItem("annnaaTasks",JSON.stringify(tasks));render()}
function render(){let list=$("#taskList");list.innerHTML="";tasks.forEach(t=>{let el=document.createElement("label");el.className="task "+(t.done?"done":"");el.innerHTML=`<input type="checkbox" ${t.done?"checked":""}><div class="info"><span class="time">${t.time}</span><p></p></div>`;el.querySelector("p").textContent=t.name;el.querySelector("input").onchange=e=>{t.done=e.target.checked;save()};list.append(el)});let total=tasks.length,done=tasks.filter(t=>t.done).length,pct=total?Math.round(done/total*100):0;$("#progressText").textContent=pct+"%";$("#progressBar").style.width=pct+"%";makeChecks("#habitList",habits,habitDone,"annnaaHabits");makeChecks("#careList",cares,careDone,"annnaaCare")}
function makeChecks(target,items,state,key){let root=$(target);root.innerHTML="";items.forEach((v,i)=>{let l=document.createElement("label");l.className="habit";l.innerHTML=`<input type="checkbox" ${state[i]?"checked":""}>`;let s=document.createElement("span");s.textContent=v;l.append(s);l.querySelector("input").onchange=e=>{state[i]=e.target.checked;localStorage.setItem(key,JSON.stringify(state))};root.append(l)})}
document.querySelectorAll(".tab").forEach(b=>b.onclick=()=>{document.querySelectorAll(".tab,.panel").forEach(x=>x.classList.remove("active"));b.classList.add("active");$("#"+b.dataset.tab).classList.add("active")});
$("#addTask").onclick=()=>{let name=prompt("Nama kegiatan:");if(!name)return;let time=prompt("Jam (contoh 15:00):","15:00")||"15:00";tasks.push({id:Date.now(),time,name,done:false});tasks.sort((a,b)=>a.time.localeCompare(b.time));save()};
$("#dateLine").textContent=new Intl.DateTimeFormat("id-ID",{weekday:"long",day:"numeric",month:"long",year:"numeric"}).format(new Date());
render();
if("serviceWorker" in navigator && location.protocol.startsWith("http")) navigator.serviceWorker.register("./sw.js").catch(()=>{});
// ===== ANN NAA LIST MONTHLY CALENDAR =====

let calendarDate = new Date();
let selectedDate = new Date();

let agendas = JSON.parse(
  localStorage.getItem("annnaaAgendas") || "{}"
);

function dateKey(date) {
  let y = date.getFullYear();
  let m = String(date.getMonth() + 1).padStart(2, "0");
  let d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function renderCalendar() {
  const year = calendarDate.getFullYear();
  const month = calendarDate.getMonth();

  const monthName = new Intl.DateTimeFormat("id-ID", {
    month: "long",
    year: "numeric"
  }).format(calendarDate);

  document.getElementById("monthTitle").textContent =
    monthName;

  const firstDay = new Date(year, month, 1);
  const totalDays = new Date(year, month + 1, 0).getDate();

  const startDay = (firstDay.getDay() + 6) % 7;

  const todayKey = dateKey(new Date());
  const selectedKey = dateKey(selectedDate);

  const calendarDays = document.getElementById("calendarDays");
  calendarDays.innerHTML = "";

  for (let i = 0; i < startDay; i++) {
    const empty = document.createElement("button");
    empty.className = "empty";
    empty.disabled = true;
    calendarDays.appendChild(empty);
  }

  for (let day = 1; day <= totalDays; day++) {
    const date = new Date(year, month, day);
    const key = dateKey(date);

    const button = document.createElement("button");
    button.textContent = day;

    if (key === todayKey) {
      button.classList.add("today");
    }

    if (key === selectedKey) {
      button.classList.add("selected");
    }

    button.onclick = () => {
      selectedDate = date;
      renderCalendar();
      renderAgenda();
    };

    calendarDays.appendChild(button);
  }

  renderAgenda();
}

function renderAgenda() {
  const title = document.getElementById("selectedDateTitle");
  const list = document.getElementById("agendaList");
  const key = dateKey(selectedDate);

  title.textContent = new Intl.DateTimeFormat("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric"
  }).format(selectedDate);

  list.innerHTML = "";

  const items = agendas[key] || [];

  if (items.length === 0) {
    const empty = document.createElement("div");
    empty.className = "agenda-item";
    empty.textContent = "Belum ada agenda. Tambahkan rencanamu 🌷";
    list.appendChild(empty);
    return;
  }

  items.forEach((item, index) => {
  const div = document.createElement("div");
  div.className = "agenda-item";

  const text = document.createElement("span");
  text.textContent = "🌸 " + item;

  const remove = document.createElement("button");
  remove.textContent = "🗑️ Hapus";

  remove.onclick = () => {
    if (!confirm("Yakin ingin menghapus agenda ini?")) return;

    agendas[key].splice(index, 1);

    if (agendas[key].length === 0) {
      delete agendas[key];
    }

    localStorage.setItem(
      "annnaaAgendas",
      JSON.stringify(agendas)
    );

    renderAgenda();
  };

  div.appendChild(text);
  div.appendChild(remove);
  list.appendChild(div);
});
}
document.getElementById("prevMonth").onclick = () => {
  calendarDate.setMonth(calendarDate.getMonth() - 1);
  renderCalendar();
};

document.getElementById("nextMonth").onclick = () => {
  calendarDate.setMonth(calendarDate.getMonth() + 1);
  renderCalendar();
};

document.getElementById("addAgenda").onclick = () => {
  const activity = prompt("Apa agendamu pada tanggal ini?");

  if (!activity || !activity.trim()) return;

  const key = dateKey(selectedDate);

  if (!agendas[key]) {
    agendas[key] = [];
  }

  agendas[key].push(activity.trim());

  localStorage.setItem(
    "annnaaAgendas",
    JSON.stringify(agendas)
  );

  renderAgenda();
};

renderCalendar();