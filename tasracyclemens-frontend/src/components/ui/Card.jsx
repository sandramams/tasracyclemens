import './Card.css';

export const Card = ({ children, title, icon, className = '', onClick, hoverable = false, padding = true }) => {
    return (
        <div className={`card ${hoverable ? 'card-hoverable' : ''} ${padding ? 'card-padding' : ''} ${className}`} onClick={onClick}>
            {(title || icon) && (
                <div className="card-header">
                    {icon && <span className="card-icon">{icon}</span>}
                    {title && <h3 className="card-title">{title}</h3>}
                </div>
            )}
            <div className="card-body">{children}</div>
        </div>
    );
};