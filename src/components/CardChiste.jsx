import { useState } from 'react';
import { IMG_CATEGORIA } from '../service/api';

const CardChiste = ({ chiste, categoria, onPuntuar }) => {
    const [guardando, setGuardando] = useState(false);
    const [mensaje, setMensaje] = useState('');
    const [error, setError] = useState('');

    const handlePuntuar = async (puntos) => {
        setGuardando(true);
        setMensaje('');
        setError('');
        try {
            await onPuntuar(chiste.id, puntos);
            setMensaje('Valoración guardada.');
        } catch (err) {
            setError(err.message);
        } finally {
            setGuardando(false);
        }
    };

    const renderStars = (rating) => {
        const stars = [];
        const roundedRating = Math.round(rating);
        for (let i = 1; i <= 5; i++) {
            stars.push(
                <span key={i} className={i <= roundedRating ? 'text-warning' : 'text-secondary'}>
                    ★
                </span>
            );
        }
        return stars;
    };

    return (
        <div className="card">
            <div className="card-body d-flex align-items-start gap-3">
                <img
                    src={`${IMG_CATEGORIA}${categoria.id}.png`}
                    alt=""
                    style={{ width: 80, height: 80, objectFit: 'contain' }}
                />
                <div className="flex-grow-1">
                    <p className="card-text text-start" dangerouslySetInnerHTML={{ __html: chiste.contenido }}></p>
                    <div className="mt-2 text-end">
                        <span className="text-muted fs-5">
                            {renderStars(chiste.avgpuntos)}
                            <span className="ms-2">({chiste.avgpuntos || 0})</span>
                        </span>
                    </div>
                    <div className="mt-2">
                        <span className="d-block">Valora este chiste:</span>
                        <div className="rating" role="group" aria-label="Valorar este chiste">
                            {[1, 2, 3, 4, 5].map((puntos) => (
                                <button
                                    key={puntos}
                                    type="button"
                                    aria-label={`${puntos} ${puntos === 1 ? 'estrella' : 'estrellas'}`}
                                    disabled={guardando}
                                    onClick={() => handlePuntuar(puntos)}
                                >
                                    ★
                                </button>
                            ))}
                        </div>
                        {guardando && <small role="status">Guardando valoración...</small>}
                        {mensaje && <small className="text-success" role="status">{mensaje}</small>}
                        {error && <small className="text-danger" role="alert">{error}</small>}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CardChiste;








