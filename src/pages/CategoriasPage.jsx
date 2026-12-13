import { useEffect, useState } from 'react';
import { getCategorias } from '../service/api';
import CardCategoria from '../components/CardCategoria';

const CategoriasPage = () => {
  const [categorias, setCategorias] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);

  // Al montar el componente se piden las marcas a la API
  useEffect(() => {
    getCategorias()
      .then((data) => {
        setCategorias(data);
      })
      .catch((e) => setError(e.message))
      .finally(() => setCargando(false));
  }, []);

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
    <main className="container py-4">
      <h2 className="mb-4 bg-secondary-subtle p-3">Categorias</h2>
      <div className="row g-3 justify-content-center">
        {categorias.map((categoria) => (
          <div key={categoria.id} className="col-6 col-md-4 col-lg-3">
            <CardCategoria categoria={categoria} />
          </div>
        ))}
      </div>
    </main>
  );
};

export default CategoriasPage;
