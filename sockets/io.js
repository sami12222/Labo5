/**
 * Fichier : io.js
 * Auteur  : Sami Abdelkhalek
 * Date    : Octobre 2025
 * Description :
 *  Module responsable de la configuration Socket.io.
 *  - Gère la connexion des clients WebSocket.
 *  - Envoie la liste initiale des items à la connexion.
 *  - Diffuse les mises à jour en temps réel (via broadcast()).
 *
 * Export :
 *   setupSocket(io, itemList)
 *     → Initialise la logique Socket.io sur le serveur.
 */

const { Server } = require('socket.io');

function initIo(httpServer, getItems) {
  const io = new Server(httpServer);

  io.on('connection', (socket) => {
    console.log('[IO] client connecté');// envoie la liste actuelle dès la connexion
    socket.emit('items', getItems());
  });

  function broadcast() {// helper: pousser la liste aux clients
    io.emit('items', getItems());
  }

  return { io, broadcast };
}

module.exports = { initIo };
