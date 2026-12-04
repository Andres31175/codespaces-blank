require('dotenv').config();
const express = require('express');
const path = require('path');
const { MongoClient } = require('mongodb');

const app = express();
const PORT = process.env.PORT || 3000;
const uri = process.env.MONGODB_URI;

let client;
let db;

async function connectDB() {
  if (db) return db;
  if (!uri) {
    throw new Error('La variable de entorno MONGODB_URI no está definida.');
  }
  client = new MongoClient(uri);
  await client.connect();
  db = client.db('comercial_db');
  return db;
}

// Servir la página principal
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Endpoint de solo lectura para consultar todos los productos
app.get('/api/productos', async (req, res) => {
  try {
    const database = await connectDB();
    const productos = await database.collection('productos').find({}).toArray();
    res.status(200).json(productos);
  } catch (error) {
    console.error('Error al consultar productos:', error);
    res.status(500).json({ error: 'Error al conectar o consultar la base de datos.' });
  }
});

// Ejecutar servidor solo en entorno local / Codespaces
if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Servidor corriendo en http://localhost:${PORT}`);
  });
}

// Exportar para Vercel
module.exports = app;