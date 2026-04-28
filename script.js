let dataGlobal = null;

// =========================
// 📥 CARGA DEL JSON
// =========================
fetch("output.json")
.then(res => res.json())
.then(data => {
    dataGlobal = data;

    console.log("✅ JSON cargado correctamente");

    renderDashboard(dataGlobal);
})
.catch(err => {
    console.error("❌ Error cargando JSON:", err);
});


// =========================
// 📊 DASHBOARD PRINCIPAL
// =========================
function renderDashboard(data) {

    // 💖 AMOR %
    new Chart(document.getElementById("loveChart"), {
        type: "doughnut",
        data: {
            labels: Object.keys(data.amor_porcentaje),
            datasets: [{
                data: Object.values(data.amor_porcentaje),
                backgroundColor: ["#ff4d6d", "#ff8fa3"]
            }]
        }
    });

    // 👥 MENSAJES POR USUARIO
    new Chart(document.getElementById("userChart"), {
        type: "bar",
        data: {
            labels: Object.keys(data.palabras_por_usuario),
            datasets: [{
                label: "Mensajes",
                data: Object.values(data.palabras_por_usuario),
                backgroundColor: "#ff4d6d"
            }]
        }
    });

    // 🔥 PALABRA DOMINANTE
    if (data.palabra_dominante) {
        document.getElementById("dominant").innerText =
            data.palabra_dominante[0] + " (" + data.palabra_dominante[1] + ")";
    }

    // 📅 DÍA MÁS ACTIVO
    document.getElementById("activeDay").innerText =
        data.dia_mas_activo || "Sin datos";

    // 💖 PALABRAS FAVORITAS
    const cascade = document.getElementById("cascade");

    if (cascade) {
        cascade.innerHTML = Object.entries(data.palabra_favorita || {})
            .map(([user, val]) =>
                `<p>💖 <b>${user}</b>: ${val?.[0] || ""} (${val?.[1] || 0})</p>`
            ).join("");
    }

    // 🏆 RANKING
    const ranking = Object.entries(data.palabras_por_usuario || {})
        .sort((a, b) => b[1] - a[1]);

    const rankingBox = document.getElementById("ranking");

    if (rankingBox) {
        rankingBox.innerHTML =
            ranking.map((r, i) =>
                `<li>🏆 #${i + 1} ${r[0]} → ${r[1]}</li>`
            ).join("");
    }

    // 💌 MENSAJES EMOCIONALES
    const emoBox = document.getElementById("emotional");

    if (emoBox && data.mensajes_emocionales) {
        emoBox.innerHTML =
            "<h3>💌 Mensajes emocionales</h3>" +
            data.mensajes_emocionales.map(m =>
                `<p><b>${m.usuario}</b> (score ${m.score})<br>${m.mensaje.slice(0, 120)}...</p>`
            ).join("");
    }
}


// =========================
// 🔎 BUSCADOR PRO (WHATSAPP STYLE)
// =========================
function searchTerm() {

    const box = document.getElementById("termBox");
    const input = document.getElementById("searchInput");

    if (!box || !input) return;

    const term = input.value.trim().toLowerCase();

    // ⏳ DATA NO LISTO
    if (!dataGlobal || !Array.isArray(dataGlobal.mensajes)) {
        box.innerHTML = "⏳ Cargando datos del chat...";
        return;
    }

    // ❌ VACÍO
    if (term.length === 0) {
        box.innerHTML = "💡 Escribe una palabra para buscar";
        return;
    }

    // 🔎 FILTRAR MENSAJES
    const results = dataGlobal.mensajes.filter(m =>
        m.mensaje && m.mensaje.toLowerCase().includes(term)
    );

    if (results.length === 0) {
        box.innerHTML = "💔 No se encontraron coincidencias";
        return;
    }

    // 👥 CONTAR POR USUARIO
    const perUser = {};

    results.forEach(m => {
        perUser[m.usuario] = (perUser[m.usuario] || 0) + 1;
    });

    const sortedUsers = Object.entries(perUser)
        .sort((a, b) => b[1] - a[1]);

    // 💥 MOSTRAR RESULTADOS
    box.innerHTML = `
        <h3>🔎 Resultados: ${results.length}</h3>

        <h4>🏆 Quién más usa esta palabra</h4>
        ${sortedUsers.map(([u, c]) =>
            `<p>💬 <b>${u}</b>: ${c} veces</p>`
        ).join("")}

        <h4>💌 Ejemplos del chat</h4>
        ${results.slice(0, 10).map(m =>
            `<p><b>${m.usuario}</b>: ${m.mensaje}</p>`
        ).join("")}
    `;
}


// =========================
// ⚡ BUSQUEDA EN VIVO (MEJORA)
// =========================
document.addEventListener("DOMContentLoaded", () => {
    const input = document.getElementById("searchInput");

    if (input) {
        input.addEventListener("input", () => {
            searchTerm();
        });
    }
});