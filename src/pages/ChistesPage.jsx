import { useLocation, useParams } from 'react-router-dom';
import { getChistesbyCategoria, getAvgPuntos, addPunto } from '../service/api';
import { useEffect, useState } from 'react';
import CardChiste from '../components/CardChiste';
import FormularioChiste from '../components/FormularioChiste';

const ChistesPage = () => {
    const { idcategoria } = useParams();
    const { state } = useLocation();
    const categoria = state?.categoria;
    const [chistes, setChistes] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState(null);
    const [mostraFormulario, setMostraFormulario] = useState(false);

    // Al montar el componente se piden las marcas a la API
    useEffect(() => {
        getChistesbyCategoria(idcategoria)
            .then((data) => {
                // Obtener el rating para cada chiste
                // Una llamada a la api dentro de un map son muchas promises
                const promesas = data.map(chiste =>
                    getAvgPuntos(chiste.id)
                        .then(rating => ({ ...chiste, avgpuntos: rating }))
                        .catch(() => ({ ...chiste, avgpuntos: 0 }))
                );
                // Por ello tenemos que lanzarlas todas de forma asincrona
                return Promise.all(promesas);
            })
            // Cuando todas las llamadas a la api obteniendo la avg de los chiste
            // haya terminado .then ya los tenemos todos => poner en var estado chistes
            .then((chistesConRating) => {
                setChistes(chistesConRating);
            })
            .catch((e) => setError(e.message))
            .finally(() => setCargando(false));
    }, [idcategoria]);

    const handleChisteAgregado = (nuevoChiste) => {
        setChistes([nuevoChiste , ...chistes]);
        setMostraFormulario(false);
    };

    const handleCancelar = () => {
        setMostraFormulario(false);
    };

    const handlePuntuar = async (idchiste, puntos) => {
        await addPunto(idchiste, puntos);

        let avgpuntos;
        try {
            avgpuntos = await getAvgPuntos(idchiste);
        } catch {
            throw new Error('La valoración se guardó, pero no se pudo actualizar el promedio.');
        }

        setChistes((actuales) => actuales.map((chiste) =>
            chiste.id === idchiste ? { ...chiste, avgpuntos } : chiste
        ));
    };

    if (cargando) return (
        <div className="container py-4">
            <div className="d-flex align-items-center gap-2" role="status">
                <span className="spinner-border spinner-border-sm text-primary" aria-hidden="true"></span>
                <span>Cargando categorias...</span>
            </div>
        </div>
    );
    if (error) return <div className="container py-4"><p className="alert alert-danger">Error: {error}</p></div>;

    return (
        <main>
            <div className="d-flex justify-content-between align-items-center m-4">
                <h3 className='btn btn-success fs-4 mb-0'>Categoría: {categoria?.nombre ?? idcategoria}</h3>
                <button
                    className="btn btn-success fs-4"
                    onClick={() => setMostraFormulario(!mostraFormulario)}
                >
                    {mostraFormulario ? 'Cancelar' : '+ Agregar chiste'}
                </button>
            </div>

            {mostraFormulario && (
                <FormularioChiste
                    idcategoria={idcategoria}
                    onChisteAgregado={handleChisteAgregado}
                    onCancelar={handleCancelar}
                />
            )} 

            <div className="row gap-3">
                {chistes.map((chiste) => (
                    <div key={chiste.id} className="col-12">
                        <CardChiste chiste={chiste} idcategoria={idcategoria} onPuntuar={handlePuntuar} />
                    </div>
                ))}
            </div>
        </main>
    );
}
export default ChistesPage;