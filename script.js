const firebaseConfig = {
  apiKey: "AIzaSyALm_JuOq9I5VO8cUsO-1VAiT1OoSUfmgY",
  authDomain: "trainerprolog.firebaseapp.com",
  projectId: "trainerprolog",
  storageBucket: "trainerprolog.firebasestorage.app",
  messagingSenderId: "17182772140",
  appId: "1:17182772140:web:80fdd60d1db59c237c8809"
};

firebase.initializeApp(firebaseConfig);
const db = firebase.firestore();

const dateInput = document.getElementById("date");
const clientInput = document.getElementById("client");
const workoutSelect = document.getElementById("workout");
const exercisesInput = document.getElementById("exercises");
const trainerInput = document.getElementById("trainer");
const historyDiv = document.getElementById("history");

dateInput.valueAsDate = new Date();

const workoutOptions = [
  'Only Chest','Only Back','Only Shoulders','Only Legs','Only Arms',
  'Chest & Triceps','Back & Biceps','Legs & Shoulders',
  'Chest, Shoulders & Triceps','Back, Rear Delts & Biceps',
  'Legs & Abs','Cross Fit Training','Cardio & Endurance',
  'Full Body Workout','Mobility & Stretching'
];

workoutSelect.innerHTML = '<option value="">Select Workout</option>';
workoutOptions.forEach(w => {
  const opt = document.createElement("option");
  opt.value = w;
  opt.textContent = w;
  workoutSelect.appendChild(opt);
});

function saveWorkout() {
  if (!dateInput.value || !clientInput.value || !workoutSelect.value) {
    alert("Please fill Date, Client & Workout");
    return;
  }
  db.collection("trainer_sessions").add({
    date: dateInput.value,
    client: clientInput.value,
    workout: workoutSelect.value,
    exercises: exercisesInput.value,
    trainer: trainerInput.value,
    createdAt: new Date()
  }).then(() => {
    alert("Workout Saved!");
    loadHistory();
  });
}

function loadHistory() {
  historyDiv.innerHTML = "";
  db.collection("trainer_sessions").orderBy("createdAt", "desc").limit(5).get().then(snapshot => {
    snapshot.forEach(doc => {
      const d = doc.data();
      // Formatting date for history view
      const displayDate = d.date.split("-").reverse().join("-");
      historyDiv.innerHTML += `
        <div class="history-card">
          <b>Date:</b> ${displayDate}<br>
          <b>Client:</b> ${d.client}<br>
          <b>Trainer:</b> ${d.trainer || "-"}<br>
          <b>Workout:</b> ${d.workout}<br>
          <b>Exercises:</b> <span class="history-exercises">${d.exercises || "-"}</span><br>
          <button class="delete-btn" onclick="deleteHistory('${doc.id}')">DELETE</button>
        </div>`;
    });
  });
}

function deleteHistory(id) {
  if (confirm("Delete this workout?")) {
    db.collection("trainer_sessions").doc(id).delete().then(loadHistory);
  }
}

function downloadPDF() {
  const { jsPDF } = window.jspdf;
  const pdf = new jsPDF();

  // Flip date from yyyy-mm-dd to dd-mm-yyyy
  const rawDate = dateInput.value;
  const formattedDate = rawDate ? rawDate.split("-").reverse().join("-") : "-";

  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(20);
  pdf.text("TRAINER WORKOUT REPORT", 105, 20, { align: "center" });
  pdf.line(20, 25, 190, 25);

  pdf.setFontSize(12);
  
  // Date Row - Heading Bold, Value Normal
  pdf.setFont("helvetica", "bold");
  pdf.text("Date:", 20, 40);
  pdf.setFont("helvetica", "normal");
  pdf.text(formattedDate, 50, 40);

  // Client Row - Heading Bold, Value Normal
  pdf.setFont("helvetica", "bold");
  pdf.text("Client:", 20, 50);
  pdf.setFont("helvetica", "normal");
  pdf.text(clientInput.value || "-", 50, 50);

  // Workout Row - Heading Bold, Value Normal
  pdf.setFont("helvetica", "bold");
  pdf.text("Workout:", 20, 60);
  pdf.setFont("helvetica", "normal");
  pdf.text(workoutSelect.value || "-", 50, 60);

  // Trainer Row - Heading Bold, Value Normal
  pdf.setFont("helvetica", "bold");
  pdf.text("Trainer:", 20, 70);
  pdf.setFont("helvetica", "normal");
  pdf.text(trainerInput.value || "-", 50, 70);

  // Exercises Row - Heading Bold, Value Normal
  pdf.setFont("helvetica", "bold");
  pdf.text("Exercises:", 20, 85);
  pdf.setFont("helvetica", "normal");
  const splitText = pdf.splitTextToSize(exercisesInput.value || "-", 170);
  pdf.text(splitText, 20, 95);

  pdf.save("Workout_Report.pdf");
}

function refreshPage() { location.reload(); }
loadHistory();