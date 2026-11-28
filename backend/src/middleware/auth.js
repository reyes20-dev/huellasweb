/**
 * Middleware de autenticación con JWT y autorización por rol.
 */
const jwt = require('jsonwebtoken');

const SECRETO = process.env.JWT_SECRET || 'huellasweb-secreto-solo-desarrollo';
const EXPIRACION = '8h';

/**
 * Firma un token JWT con los datos públicos del usuario.
 * @param {{id:number, nombre:string, correo:string, rol:string}} usuario
 * @returns {string} token firmado
 */
function firmarToken(usuario) {
  return jwt.sign(
    { sub: usuario.id, nombre: usuario.nombre, correo: usuario.correo, rol: usuario.rol },
    SECRETO,
    { expiresIn: EXPIRACION }
  );
}

/**
 * Exige un encabezado Authorization: Bearer <token> válido.
 * Si es válido deja el usuario en req.usuario.
 */
function requiereAutenticacion(req, res, next) {
  const encabezado = req.headers.authorization || '';
  const [tipo, token] = encabezado.split(' ');
  if (tipo === 'Bearer' && token) {
    try {
      req.usuario = jwt.verify(token, SECRETO);
      next();
    } catch (error) {
      res.status(401).json({ mensaje: 'Token inválido o expirado' });
    }
  } else {
    res.status(401).json({ mensaje: 'Se requiere iniciar sesión' });
  }
}

/**
 * Restringe una ruta a ciertos roles.
 * @param {...string} roles roles permitidos
 */
function permiteRoles(...roles) {
  return (req, res, next) => {
    if (roles.includes(req.usuario.rol)) {
      next();
    } else {
      res.status(403).json({ mensaje: 'No tiene permisos para esta acción' });
    }
  };
}

module.exports = { firmarToken, requiereAutenticacion, permiteRoles };
