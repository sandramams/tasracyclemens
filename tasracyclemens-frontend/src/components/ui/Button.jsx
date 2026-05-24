import './Button.css';

export const Button = ({ children, variant = 'primary', size = 'md', icon, onClick, disabled, type = 'button', fullWidth, className = '' }) => {
    return (
        <button
            type={type}
            className={`btn btn-${variant} btn-${size} ${fullWidth ? 'btn-full' : ''} ${className}`}
            onClick={onClick}
            disabled={disabled}
        >
            {icon && <span className="btn-icon">{icon}</span>}
            {children}
        </button>
    );
};