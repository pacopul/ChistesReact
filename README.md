# Chistes Azarquiel

Aplicación didáctica de React para consultar chistes por categoría, añadir chistes y valorarlos con estrellas. Los datos se obtienen y guardan mediante una API externa.

El proyecto sirve para practicar:

- Componentes, JSX, renderizado de listas y condicionales.
- Estado con `useState` y efectos con `useEffect`.
- Navegación con React Router.
- Peticiones HTTP `GET` y `POST` con `fetch`, promesas y `async/await`.
- Comunicación entre componentes mediante **props**, tanto datos de padre a hijo como funciones que permiten al hijo avisar al padre.
- Formularios controlados, tratamiento de errores y estados de carga.

## Tecnologías

- React y React DOM.
- Vite para el servidor de desarrollo y la compilación.
- React Router para las rutas.
- Bootstrap y CSS para la presentación.
- ESLint para analizar el código.

## Instalación y ejecución

Se necesitan Node.js y npm. La versión de Vite instalada requiere Node.js `^20.19.0` o `>=22.12.0`. También se necesita acceso a la API configurada en el proyecto.

```bash
npm install
npm run dev
```

Abre en el navegador la dirección que indique Vite, normalmente `http://localhost:5173/`.

Otros comandos disponibles:

```bash
npm run lint     # Analiza el código con ESLint
npm run build    # Genera la versión de producción en dist/
npm run preview  # Sirve localmente la compilación generada
```

`preview` requiere haber ejecutado antes `npm run build`. El proyecto no tiene actualmente un script de pruebas automatizadas.

## Funcionalidades

1. La página inicial muestra las categorías obtenidas de la API.
2. Al seleccionar una categoría, se muestran sus chistes y su valoración media.
3. Cada tarjeta incluye la imagen de la categoría y permite enviar una valoración de una a cinco estrellas.
4. El botón **Agregar chiste** abre un formulario para guardar un chiste en la categoría seleccionada.
5. Se muestran mensajes de carga y de error; al guardar una valoración se muestra también una confirmación.

## Estructura principal

```text
src/
├── main.jsx                    # Monta App y carga los estilos
├── App.jsx                     # Define las rutas
├── index.css                   # Estilos de las estrellas
├── components/
│   ├── RootLayout.jsx          # Estructura común y Outlet
│   ├── Header.jsx              # Cabecera
│   ├── Footer.jsx              # Pie de página
│   ├── CardCategoria.jsx       # Categoría y enlace a sus chistes
│   ├── CardChiste.jsx          # Chiste, promedio y controles de valoración
│   └── FormularioChiste.jsx    # Formulario para añadir un chiste
├── pages/
│   ├── CategoriasPage.jsx      # Obtiene y muestra las categorías
│   └── ChistesPage.jsx         # Obtiene y gestiona los chistes de una categoría
└── service/
    └── api.js                  # Funciones para comunicarse con la API
```

## Rutas y navegación

Las rutas se definen en [`App.jsx`](./src/App.jsx):

| Ruta | Página |
| --- | --- |
| `/` | Listado de categorías |
| `/categorias` | Listado de categorías |
| `/categoria/:idcategoria/chistes` | Chistes de una categoría |

[`RootLayout`](./src/components/RootLayout.jsx) muestra la cabecera y el pie comunes. El componente `Outlet` es el lugar donde React Router renderiza la página correspondiente a la ruta.

Al pulsar una tarjeta, [`CardCategoria`](./src/components/CardCategoria.jsx) navega mediante `Link` y pasa el objeto de la categoría en el estado de navegación:

```jsx
<Link
  to={`/categoria/${categoria.id}/chistes`}
  state={{ categoria }}
>
  {/* Contenido de la tarjeta */}
</Link>
```

[`ChistesPage`](./src/pages/ChistesPage.jsx) obtiene el identificador de la URL con `useParams()` y la categoría enviada con `useLocation()`:

```jsx
const { idcategoria } = useParams();
const { state } = useLocation();
const categoria = state?.categoria;
```

La página muestra el nombre de la categoría si se recibe en el estado de navegación; en caso contrario, muestra el identificador de la URL. Este identificador también permite cargar la imagen de cada tarjeta al abrir la ruta directamente.

## Comunicación entre componentes mediante props

Las props son valores que un componente padre entrega a un componente hijo. Pueden ser datos o funciones. El hijo no modifica directamente el estado del padre: cuando necesita comunicar una acción, llama a una función recibida por props y el padre decide cómo actualizar su estado.

```text
CategoriasPage
  └── CardCategoria       ← categoria

ChistesPage
  ├── FormularioChiste    ← idcategoria, onChisteAgregado, onCancelar
  └── CardChiste          ← chiste, idcategoria, onPuntuar
```

### Del padre al hijo: datos

En `CategoriasPage`, cada objeto `categoria` se entrega a una tarjeta:

```jsx
<CardCategoria categoria={categoria} />
```

El hijo recibe la prop mediante desestructuración:

```jsx
const CardCategoria = ({ categoria }) => {
  // Puede consultar categoria.id y categoria.nombre
};
```

De forma similar, `ChistesPage` entrega a cada `CardChiste` el objeto `chiste` y el identificador `idcategoria`. La tarjeta muestra el contenido, la media y la imagen. La URL de la imagen sigue el patrón `IMG_CATEGORIA + idcategoria + ".png"`.

### Del hijo al padre: `onPuntuar`

`ChistesPage` es el padre y mantiene la lista de chistes. Pasa su función `handlePuntuar` a cada tarjeta:

```jsx
<CardChiste
  chiste={chiste}
  idcategoria={idcategoria}
  onPuntuar={handlePuntuar}
/>
```

En `CardChiste`, al pulsar una estrella, se llama a la función recibida y se le pasan el identificador y la puntuación:

```jsx
await onPuntuar(chiste.id, puntos);
```

El flujo es el siguiente:

1. El hijo recibe la pulsación y llama a `onPuntuar`.
2. Se ejecuta `handlePuntuar` en el padre, que envía el voto con `addPunto`.
3. Si el envío se completa, el padre consulta de nuevo la media con `getAvgPuntos` y actualiza la lista.
4. El hijo espera a que termine la operación y muestra un mensaje de éxito o error.

Mientras se guarda, los botones de valoración de esa tarjeta están deshabilitados. Si falla el envío del voto, el error llega al `catch` de la tarjeta. Si el voto se guarda pero falla la consulta posterior de la media, el padre comunica esa situación con un mensaje diferente.

### Del hijo al padre: `onChisteAgregado` y `onCancelar`

`ChistesPage` muestra el formulario cuando `mostraFormulario` es verdadero y le pasa tres props:

```jsx
<FormularioChiste
  idcategoria={idcategoria}
  onChisteAgregado={handleChisteAgregado}
  onCancelar={handleCancelar}
/>
```

- **`idcategoria`**: dato que el formulario necesita para asociar el nuevo chiste a la categoría.
- **`onChisteAgregado`**: después de guardar, el formulario llama a `onChisteAgregado(resultado.chiste)`. El padre recibe el chiste, lo añade al principio de la lista y cierra el formulario.
- **`onCancelar`**: el botón Cancelar del formulario llama a esta función; el padre cambia su estado para ocultar el formulario.

El formulario mantiene su propio estado para el contenido, la carga y los errores; la visibilidad y la lista pertenecen al padre.

## Estado, efectos y actualización de listas

`useState` guarda datos que pueden cambiar y provocar un nuevo renderizado. Por ejemplo, `ChistesPage` mantiene la lista de chistes, la carga, los errores y la visibilidad del formulario. `FormularioChiste` utiliza un campo controlado: el valor del `textarea` procede de `contenido` y `onChange` actualiza ese estado.

`useEffect` se utiliza para cargar categorías o chistes. En `ChistesPage`, la dependencia `[idcategoria]` hace que el efecto se ejecute al montar la página y cuando cambie ese identificador.

Para obtener las medias se crea una promesa por cada chiste con `map` y se espera a todas con `Promise.all`. Si una consulta individual de media falla, el código asigna `0` a ese chiste; si falla la carga de la lista de chistes, se muestra un error en la página.

El operador *spread* permite crear nuevas estructuras sin modificar la anterior:

```js
// Crea un array nuevo, colocando el chiste recién añadido al principio.
setChistes([nuevoChiste, ...chistes]);

// Crea un objeto nuevo con las propiedades del chiste y una media actualizada.
{ ...chiste, avgpuntos }
```

En el segundo ejemplo, `avgpuntos` reemplaza la propiedad anterior si ya existía. Para actualizar una tarjeta concreta se utiliza `map`: el chiste cuyo `id` coincide se copia con su nueva media; los demás se conservan.

## Acceso a la API

Todas las funciones de acceso están en [`src/service/api.js`](./src/service/api.js).

`request` utiliza `fetch`, comprueba `respuesta.ok` y devuelve el JSON. Si el servidor responde con error, intenta mostrar su campo `msg`; si no está disponible, utiliza el estado HTTP. `postJson` reutiliza `request` y envía el cuerpo como JSON con la cabecera `Content-Type: application/json`.

### Servicios GET

| Función | Ruta | Resultado que utiliza el código |
| --- | --- | --- |
| `getCategorias()` | `/categorias` | `datos.categorias` |
| `getChistesbyCategoria(idcategoria)` | `/categoria/{idcategoria}/chistes` | `datos.chistes` |
| `getAvgPuntos(idchiste)` | `/chiste/{idchiste}/avgpuntos` | `datos.avg` |

### Servicios POST

| Función | Ruta | Datos enviados |
| --- | --- | --- |
| `addChiste(chiste)` | `/chiste` | Objeto con `contenido` e `idcategoria` |
| `addPunto(idchiste, puntos)` | `/chiste/{idchiste}/punto` | Objeto con `idchiste` y `puntos` |

Por ejemplo, para valorar el chiste 7 con 3 estrellas, `addPunto(7, 3)` envía:

```json
{
  "idchiste": 7,
  "puntos": 3
}
```

Al guardar un chiste, el formulario impide enviar contenido vacío o compuesto solo por espacios y convierte `idcategoria` a número. Después espera que la respuesta contenga el chiste en `resultado.chiste`.

## Estrellas y estilos

La media se representa con cinco estrellas. Las estrellas para votar son botones independientes con etiquetas accesibles, por lo que se pueden utilizar también con el teclado.

El CSS de [`index.css`](./src/index.css) colorea las estrellas de dorado al pasar el ratón o al usar el foco. El selector `~` vuelve a poner en gris las estrellas posteriores a la elegida. Bootstrap proporciona las clases utilizadas para tarjetas, botones, cuadrículas y espaciado.

## Recorrido recomendado para el alumnado

1. Empieza por `main.jsx`, `App.jsx` y `RootLayout.jsx` para seguir el montaje y las rutas.
2. Lee `CategoriasPage` y `CardCategoria` para ver una petición GET, una lista y una prop de datos.
3. Sigue el `Link`, `useParams` y `useLocation` hasta `ChistesPage`.
4. Recorre `onPuntuar` desde `CardChiste` hasta el padre y después hasta `addPunto` y `getAvgPuntos`.
5. Recorre el formulario, el POST de `addChiste` y las funciones `onChisteAgregado` y `onCancelar`.
6. Abre las herramientas del navegador y observa las peticiones y sus respuestas mientras utilizas la aplicación.
