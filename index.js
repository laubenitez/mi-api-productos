require('dotenv').config();

const express = require('express');
const client = require('./config/connection.js');

const app = express();

// Middlewares
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

const DB_NAME = process.env.DB_NAME;

// =======================
// LISTAR PRODUCTOS
// =======================
app.get('/productos', async (req, res) => {
    try {
        const db = client.db(DB_NAME);
        const productos = await db
            .collection('productos')
            .find({})
            .toArray();

        res.json(productos);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// =======================
// BUSCAR POR ID
// =======================
app.get('/productos/:id', async (req, res) => {
    try {
        const db = client.db(DB_NAME);
        const producto = await db.collection('productos').findOne({
            consecutivo: Number(req.params.id)
        });

        if (!producto) {
            return res.status(404).json({ mensaje: 'Producto no encontrado' });
        }

        res.json(producto);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// =======================
// CREAR PRODUCTO
// =======================
app.post('/productos', async (req, res) => {
    try {
        const db = client.db(DB_NAME);

        const productoNuevo = {
            consecutivo: Number(req.body.consecutivo),
            nombre: req.body.nombre,
            precio: Number(req.body.precio)
        };

        const resultado = await db.collection('productos').insertOne(productoNuevo);

        res.json({
            mensaje: "Producto creado correctamente",
            resultado
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// =======================
// ACTUALIZAR PRODUCTO
// =======================
app.put('/productos/:id', async (req, res) => {
    try {
        const db = client.db(DB_NAME);

        const productoActualizado = {
            nombre: req.body.nombre,
            precio: Number(req.body.precio)
        };

        const resultado = await db.collection('productos').updateOne(
            { consecutivo: Number(req.params.id) },
            { $set: productoActualizado }
        );

        if (resultado.matchedCount === 0) {
            return res.status(404).json({ mensaje: 'Producto no encontrado' });
        }

        res.json({ mensaje: 'Producto actualizado correctamente' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// =======================
// ELIMINAR PRODUCTO
// =======================
app.delete('/productos/:id', async (req, res) => {
    try {
        const db = client.db(DB_NAME);

        const resultado = await db.collection('productos').deleteOne({
            consecutivo: Number(req.params.id)
        });

        if (resultado.deletedCount === 0) {
            return res.status(404).json({ mensaje: 'Producto no encontrado' });
        }

        res.json({ mensaje: 'Producto eliminado correctamente' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// =======================
// INICIAR SERVIDOR + MONGO (Siempre al final)
// =======================
async function startServer() {
    try {
        await client.connect();
        console.log("Mongo conectado exitosamente");

        app.listen(process.env.PORT, () => {
            console.log("Servidor corriendo en puerto", process.env.PORT);
        });
    } catch (err) {
        console.error("Error conectando a MongoDB:", err.message);
    }
}

startServer();