const pool = require('../config/db');

const searchProductos = async (request, response) => {
    try {
        const { q } = request.query;

        if (!q || q.trim() === '') {
            return response.status(400).json({
                error: 'El parámetro de búsqueda "q" es requerido'
            });
        }

        const query = `
            SELECT id, nombre, descripcion, precio, stock, 'General' as categoria_id
            FROM productos
            WHERE nombre ILIKE $1 OR descripcion ILIKE $1
            ORDER BY nombre ASC
        `;

        const searchTerm = `%${q}%`;
        
        const result = await pool.query(query, [searchTerm]);

        response.status(200).json({
            cantidad: result.rows.length,
            productos: result.rows
        });
    } catch (error) {
        console.log(`Error en búsqueda: ${error}`);
        response.status(500).json({
            error: 'Error al buscar productos',
            detalles: error.message
        });
    }
};

const getAllProductos = async (request, response) => {
    try {
        const query = `
            SELECT id, nombre, descripcion, precio, stock, 'General' as categoria_id
            FROM productos
            ORDER BY nombre ASC
        `;

        const result = await pool.query(query);

        response.status(200).json({
            cantidad: result.rows.length,
            productos: result.rows
        });
    } catch (error) {
        console.log(`Error al obtener productos: ${error}`);
        response.status(500).json({
            error: 'Error al obtener productos',
            detalles: error.message
        });
    }
};
const crearProducto = async (req, res) => {
    const { nombre, precio, stock, imagen_url, descripcion, id_categoria, youtube_id} = req.body;

    try {
        if (!nombre || !precio || !id_categoria) {
            return res.status(400).json({msg: 'Los campos nombre, precio e id_categoria son obligatorios'});
        }

        const result = await pool.query( `INSERT INTO productos (nombre, precio, stock, imagen_url, descripcion, id_categoria, youtube_id)
             VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
            [nombre, precio, stock || 0, imagen_url || null, descripcion || null, id_categoria, youtube_id || null]
        );

        res.status(201).json(result.rows[0]);
    } catch (error) {
        console.error("ERROR crearProducto:", error);
        res.status(500).json({ error: 'Error al crear producto', detalle: error.message });
    }
}

module.exports = { searchProductos, getAllProductos, crearProducto };
