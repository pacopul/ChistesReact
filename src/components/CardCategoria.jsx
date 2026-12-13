import { Link } from 'react-router-dom';
import { IMG_CATEGORIA } from '../service/api';

const CardCategoria = ({ categoria }) => (
  // Se envía la marca en el state para recogerla en el detalle
  <Link
    to={`/categoria/${categoria.id}/chistes`}
    state={{ categoria }}
    className="card h-100 text-center text-decoration-none text-dark shadow-sm"
  >
    <img
    
      src={`${IMG_CATEGORIA}${categoria.id}.png`}
      alt={categoria.nombre}
      className="card-img-top p-3"
      style={{ height: 140, objectFit: 'contain' }}
    />
    <div className="card-body">
      <h5 className="card-title">{categoria.nombre}</h5>
    </div>
  </Link>
);

export default CardCategoria;
