class ApiError extends Error {
    constructor(msg, code) { super(msg); this.code = code; }
}
class NotFoundError extends ApiError { constructor(m='Non trouvé') { super(m,404); } }
class UnauthorizedError extends ApiError { constructor(m='Non autorisé') { super(m,401); } }
class ValidationError extends ApiError { constructor(m='Validation', e=[]) { super(m,422); this.errors=e; } }
module.exports = { ApiError, NotFoundError, UnauthorizedError, ValidationError };