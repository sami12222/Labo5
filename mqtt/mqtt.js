/**
 * Fichier : mqtt.js
 * Auteur  : Sami Abdelkhalek
 * Date    : Octobre 2025
 * Description :
 *  Module responsable de la gestion du broker MQTT local.
 *  - Se connecte au broker Mosquitto.
 *  - Souscrit aux topics ITEM/MODULE/*.
 *  - Publie sur ITEM/WEB/* lorsque le serveur reçoit des requêtes REST.
 *  - Appelle la fonction de rappel onChange() pour déclencher broadcast().
 *
 * Export :
 *  setupMqtt(url, itemList, onChange)
 *    retourne { client, publish }
 */

const mqtt = require('mqtt');

function setupMqtt(url, itemList, onChange) {
  const client = mqtt.connect(url);

  client.on('connect', () => {
    console.log('[MQTT] Connecté à', url);
    client.subscribe(['ITEM/MODULE/NEW', 'ITEM/MODULE/DELETE/ID', 'ITEM/MODULE/DELETE/NAME', 'ITEM/MODULE/UPDATE']);
  });

  client.on('error', (err) => {
    console.error('[MQTT] Erreur:', err.message);
  });

  client.on('message', (topic, payload) => {
    try {
      const msg = JSON.parse(payload.toString());
      console.log('[MQTT][RX]', topic, msg);

      if (topic === 'ITEM/MODULE/NEW') {
        if (msg && msg.nom && msg.prix !== undefined) {
          itemList.add({ nom: String(msg.nom), prix: Number(msg.prix) });
          onChange();
        }
      }

      if (topic === 'ITEM/MODULE/DELETE/ID') {
        const ok = itemList.deleteById(msg.id);
        if (!ok) console.log('[WARN] Suppression par ID impossible (MODULE) id=', msg.id);
        onChange();
      }

      if (topic === 'ITEM/MODULE/DELETE/NAME') {
        const removed = itemList.deleteByName(msg.nom);
        if (!removed) console.log('[WARN] Suppression par nom impossible (MODULE) nom=', msg.nom);
        onChange();
      }

      if (topic === 'ITEM/MODULE/UPDATE') {
        const updated = itemList.update(msg.id, { nom: msg.nom, prix: msg.prix });
        if (!updated) console.log('[WARN] Update impossible (MODULE) id=', msg.id);
        onChange();
      }
    } catch (e) {
      console.error('[MQTT] Message invalide sur topic', topic, 'payload=', payload.toString());
    }
  });

  function publish(topic, obj) {
    try {
      client.publish(topic, JSON.stringify(obj));
      console.log('[MQTT][TX]', topic, obj);
    } catch (e) {
      console.error('[MQTT] Publication échouée', e.message);
    }
  }

  return { client, publish };
}

module.exports = setupMqtt; //Export de la fonction elle-même
