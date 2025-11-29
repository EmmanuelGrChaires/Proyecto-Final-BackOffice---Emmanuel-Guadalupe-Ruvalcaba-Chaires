const API_BASE = "https://portfolio-api-three-black.vercel.app/api/v1";
let token = localStorage.getItem("authToken");

if (!token) {
    alert("No hay sesión iniciada.");
    window.location.href = "index.html";
}

const userName = localStorage.getItem("userName");
const userItsonId = localStorage.getItem("userItsonId");

const userInfoDiv = document.querySelector("#userInfo");
if (userInfoDiv) {
    userInfoDiv.textContent = `${userName} — ${userItsonId}`;
}


document.querySelector("#logoutBtn").addEventListener("click", () => {
    localStorage.removeItem("authToken");
    localStorage.removeItem("userName");
    localStorage.removeItem("userEmail");
    localStorage.removeItem("userItsonId");
    localStorage.removeItem("userId");

    window.location.href = "index.html";
});
const contenedor = document.querySelector("#contenedorProyectos");
let updateId = null;


async function loadProjects() {
    try {
        const res = await fetch(`${API_BASE}/projects`, {
            headers: { "auth-token": token }
        });

        if (!res.ok) throw new Error("Error al obtener proyectos");

        const data = await res.json();
        contenedor.innerHTML = "";

        data.forEach(p => {
            const image = p.images?.length > 0 ? p.images[0] : "https://placehold.co/150";

            const div = document.createElement("div");
            div.classList.add("project");

            div.innerHTML = `
                <img class="project-img" src="${image}">
                <h3>${p.title}</h3>
                <p>${p.description}</p>
                <p><strong>Tecnologías:</strong> ${p.technologies.join(", ")}</p>

                <a href="${p.repository}" target="_blank">Repositorio</a>
                <br><br>

                <button onclick="prepareUpdate(
                    '${p._id}',
                    '${p.title}',
                    '${p.description}',
                    '${p.technologies}',
                    '${p.repository}',
                    '${image}'
                )">Actualizar</button>

                <button onclick="deleteProject('${p._id}')">Eliminar</button>
            `;

            contenedor.append(div);
        });

    } catch (err) {
        console.error(err);
        contenedor.innerHTML = "<p>Error al cargar proyectos</p>";
    }
}

document.querySelector("#btnGuardar").addEventListener("click", async () => {
    const imageValue = imagen.value.trim();

    const project = {
        title: titulo.value,
        description: descripcion.value,
        technologies: tecnologias.value.split(",").map(t => t.trim()),
        repository: repositorio.value,
        images: imageValue ? [imageValue] : []   
    };

    const res = await fetch(`${API_BASE}/projects`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "auth-token": token
        },
        body: JSON.stringify(project)
    });

    if (res.ok) {
        titulo.value = "";
        descripcion.value = "";
        tecnologias.value = "";
        repositorio.value = "";
        imagen.value = "";
        loadProjects();
    } else {
        alert("Error al crear proyecto");
    }
});


function prepareUpdate(id, title, description, technologies, repository, image) {
    updateId = id;

    titulo.value = title;
    descripcion.value = description;
    tecnologias.value = technologies.replace(/,/g, ", ");
    repositorio.value = repository;
    imagen.value = image || "";

    document.querySelector("#btnGuardar").style.display = "none";
    document.querySelector("#btnActualizar").style.display = "block";
}

document.querySelector("#btnActualizar").addEventListener("click", async () => {
    if (!updateId) return;

    const imageValue = imagen.value.trim();

    const project = {
        title: titulo.value,
        description: descripcion.value,
        technologies: tecnologias.value.split(",").map(t => t.trim()),
        repository: repositorio.value,
        images: imageValue ? [imageValue] : []
    };

    const res = await fetch(`${API_BASE}/projects/${updateId}`, {
        method: "PUT",
        headers: {
            "Content-Type": "application/json",
            "auth-token": token
        },
        body: JSON.stringify(project)
    });

    if (res.ok) {
        updateId = null;
        titulo.value = "";
        descripcion.value = "";
        tecnologias.value = "";
        repositorio.value = "";
        imagen.value = "";

        document.querySelector("#btnGuardar").style.display = "block";
        document.querySelector("#btnActualizar").style.display = "none";

        loadProjects();
    }
});


async function deleteProject(id) {
    await fetch(`${API_BASE}/projects/${id}`, {
        method: "DELETE",
        headers: { "auth-token": token }
    });
    loadProjects();
}

loadProjects();
