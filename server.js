/* Laboratoire 5 — version factorisée */
const path = require('path');
const express = require('express');
const bodyParser = require('body-parser');
const http = require('http');

const ItemList = require('./modules/itemList');
const { initIo } = require('./sockets/io');
const setupMqtt = require('./mqtt/mqtt');
const buildItemsRouter = require('./routes/item.routes');

// ====== Configuration ======
const PORT = process.env.PORT || 3000;
const MQTT_URL = process.env.MQTT_URL || 'mqtt://localhost';

// ====== App/Server ======
const app = express();
const server = http.createServer(app);

app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, 'public')));

// ====== Données ======
const itemList = new (require('./modules/itemList'))(); // ou: const itemList = new ItemList();

// ====== Socket.io (extrait) ======
const { broadcast } = initIo(server, () => itemList.all());

// ====== MQTT (extrait) ======
const { publish } = setupMqtt(MQTT_URL, itemList, () => broadcast());

// ====== Routes REST (extraites) ======
app.use('/api/items', buildItemsRouter(itemList, publish, broadcast));

// ====== Lancement ======
server.listen(PORT, () => {
  console.log(`Serveur démarré sur http://localhost:${PORT}`);
});
