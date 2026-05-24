import './Input.css';

export const Input = ({ label, icon, error, type = 'text', className = '', ...props }) => {
    return (
        <div className={`input-group ${error ? 'input-error' : ''} ${className}`}>
            {label && <label className="input-label">{label}</label>}
            <div className="input-wrapper">
                {icon && <span className="input-icon">{icon}</span>}
                <input type={type} className="input-field" {...props} />
            </div>
            {error && <span className="input-error-text">{error}</span>}
        </div>
    );
};