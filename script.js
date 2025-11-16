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

// selecionar horario 
