const form = document.querySelector(".form");//formulário do site
const dateInput = document.getElementById("date");//usuário escolhe a data
const clientInput = document.getElementById("client");//input onde digita o nome
const hoursList = document.getElementById("hours");//container que contém todos os horários
const allHours = Array.from(hoursList.querySelectorAll(".hour"));//lista com todos os botões de horários

let selectedHour = null;
let schedules = JSON.parse(localStorage.getItem("schedules")) || [];//Recuperar agendamentos do localStorage

// Atualiza a tela ao carregar
updateAvailableHours();
updateScheduleView();

// selecionar horario  quando a pessoa clicar na lsita de horarios verifica 
hoursList.addEventListener("click", (e) => {
  const target = e.target;//const criada para representar  onde o usuario clicou 
  if (!target.classList.contains("hour")) return;
  if (target.classList.contains("hour-unavailable")) return;

  allHours.forEach((h) => h.classList.remove("hour-selected"));
  target.classList.add("hour-selected");
  selectedHour = target.getAttribute("value");//guada dentro da variavel o horario
});

//envio doformulario 
form.addEventListener("submit", async (event) => {
  event.preventDefault();

  const date = dateInput.value;
  const client = clientInput.value.trim();

  if (!date || !client || !selectedHour) {
    alert("Preencha todos os campos e selecione um horário!");
    return;
  }

  // Verifica conflito local
  const conflict = schedules.find((s) => s.date === date && s.hour === selectedHour);
  if (conflict) {
    alert("Este horário já está ocupado!");
    return;
  }

  const newSchedule = { date, hour: selectedHour, client };

  // --- Envio para o servidor PHP ---
  try {
    const resp = await fetch("./save.php", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newSchedule),
    });

    const result = await resp.json().catch(() => null);

    if (!resp.ok) {
      const msg = result && result.message ? result.message : `Erro do servidor: ${resp.status}`;
      alert(msg);
      return;
    }

    alert(result && result.message ? result.message : "Agendamento salvo!");

    //atualiza localStorage e UI
    schedules.push(newSchedule);
    localStorage.setItem("schedules", JSON.stringify(schedules));
    form.reset();
    selectedHour = null;
    updateScheduleView();
    updateAvailableHours();
  } catch (err) {
    console.error("Erro ao conectar com o servidor:", err);
    alert("Erro ao salvar no servidor. Verifique se o PHP está rodando.");
  }
});

// Atualiza lista de horários disponíveis/ocupados
function updateAvailableHours() {
  const date = dateInput.value;
  const dailySchedules = schedules.filter((s) => s.date === date);//retorna apenasps da data selecionada

  allHours.forEach((h) => {
    const hourValue = h.getAttribute("value");
    const isOccupied = dailySchedules.some((s) => s.hour === hourValue);

    h.classList.remove("hour-selected", "hour-available", "hour-unavailable");
//verifica se o horario esta ocupado ou não
    if (isOccupied) {
      h.classList.add("hour-unavailable");
      h.style.opacity = "0.5";
      h.style.cursor = "not-allowed";
    } else {
      h.classList.add("hour-available");
      h.style.opacity = "1";
      h.style.cursor = "pointer";
    }
  });
}

// Atualiza o painel lateral de agendamentos
function updateScheduleView() {
  const morning = document.getElementById("period-morning");
  const afternoon = document.getElementById("period-afternoon");
  const night = document.getElementById("period-night");

  morning.innerHTML = "";
  afternoon.innerHTML = "";
  night.innerHTML = "";

  const date = dateInput.value;
  const filtered = schedules.filter((s) => s.date === date);//pega somente agendamentos do dia atual e coloa na lista certa

  filtered.forEach((s) => {
    const li = document.createElement("li");
    li.innerHTML = `
      <strong>${s.hour}</strong>
      <span>${s.client}</span>
      <img src="./src/assets/cancel.svg" alt="Cancelar" class="cancel-icon" />
    `;

    li.querySelector(".cancel-icon").addEventListener("click", () => {
      schedules = schedules.filter(
        (item) => !(item.date === s.date && item.hour === s.hour)
      );
      localStorage.setItem("schedules", JSON.stringify(schedules));
      updateScheduleView();
      updateAvailableHours();
    });

    if (s.hour < "13:00") morning.appendChild(li);
    else if (s.hour < "19:00") afternoon.appendChild(li);
    else night.appendChild(li);
  });
}


// Atualiza quando muda a data
dateInput.addEventListener("change", () => {
  updateScheduleView();
  updateAvailableHours();
});

// carrega agendamentos do servidor agendamentos.json
window.addEventListener("DOMContentLoaded", () => {
  fetch("./agendamentos.json")
    .then((res) => res.json())
    .then((data) => {
      if (Array.isArray(data)) {
        schedules = data;
        localStorage.setItem("schedules", JSON.stringify(data));
        updateAvailableHours();
        updateScheduleView();
      }
    })
    .catch(() => {
      console.log("Nenhum agendamento encontrado no servidor ainda.");
    });
});



