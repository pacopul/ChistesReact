const BASE_URL = 'http://www.ies-azarquiel.es/paco/apichistes';

export const IMG_CATEGORIA = `${BASE_URL}/img/`;

async function request(path, options = {}) {
  const respuesta = await fetch(`${BASE_URL}${path}`, options);
  if (!respuesta.ok) {
    // La API devuelve el motivo del error en el campo "msg", por ejemplo {"msg": "Nick ya existe..."}
    const datosError = await respuesta.json().catch(() => null);
    throw new Error(datosError?.msg || `Error ${respuesta.status}: ${respuesta.statusText}`);
  }
  return respuesta.json();
}

function postJson(path, datos) {
  return request(path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(datos),
  });
}

// Devuelve el array de categorias
export async function getCategorias() {
  const datos = await request('/categorias');
  return datos.categorias;
}

// Devuelve el array de chistes de una categoria
export async function getChistesbyCategoria(idcategoria) {
  const datos = await request(`/categoria/${idcategoria}/chistes`);
  return datos.chistes;
}

// Devuelve el array de usuarios
export async function getUsuarios() {
  const datos = await request('/usuarios');
  return datos.usuarios;
}

// Busca un usuario por nick y contraseña
export async function getUsuario(nick, pass) {
  // Por ejemplo: /usuario?nick=ana&pass=1234
  const parametros = new URLSearchParams({ nick, pass });
  const datos = await request(`/usuario?${parametros}`);
  return datos.usuario;
}

// Registra un usuario con los campos que espera la API
export async function addUsuario(usuario) {
  return postJson('/usuario', usuario);
}

// Agrega un nuevo chiste
export async function addChiste(chiste) {
  return postJson('/chiste', chiste);
}

// Agrega una puntuación a un chiste
export async function addPunto(idchiste, puntos) {
  return postJson(`/chiste/${idchiste}/punto`, { idchiste, puntos });
}

// Obtiene el rating promedio de estrellas de un chiste (1-5)
export async function getAvgPuntos(idchiste) {
  const datos = await request(`/chiste/${idchiste}/avgpuntos`);
  return datos.avg;
}

