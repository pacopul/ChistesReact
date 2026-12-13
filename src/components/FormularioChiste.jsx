import { useState } from 'react';
import { addChiste } from '../service/api';

const FormularioChiste = ({ idcategoria, onChisteAgregado, onCancelar }) => {
  const [contenido, setContenido] = useState('');
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!contenido.trim()) {
      setError('Por favor, ingresa el contenido del chiste');
      return;
    }

    setCargando(true);
    setError(null);

    try {
      const nuevoChiste = {
        contenido: contenido,
        idcategoria: parseInt(idcategoria),
      };
      
      const resultado = await addChiste(nuevoChiste);
      setContenido('');
      onChisteAgregado(resultado.chiste);
    } catch (err) {
      setError(err.message);
    } finally {
      setCargando(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="card mb-4">
      <div className="card-body">
        <h6 className="card-title">Agregar nuevo chiste</h6>
        
        {error && <div className="alert alert-danger" role="alert">{error}</div>}
        
        <div className="mb-3">
          <label htmlFor="contenido" className="form-label">Contenido del chiste</label>
          <textarea
            id="contenido"
            className="form-control"
            rows="3"
            value={contenido}
            onChange={(e) => setContenido(e.target.value)}
            placeholder="Escribe tu chiste aquí..."
            disabled={cargando}
          />
        </div>

        <div className="d-flex gap-2">
          <button
            type="submit"
            className="btn btn-primary"
            disabled={cargando}
          >
            {cargando ? 'Guardando...' : 'Guardar chiste'}
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={onCancelar}
            disabled={cargando}
          >
            Cancelar
          </button>
        </div>
      </div>
    </form>
  );
};

export default FormularioChiste;
