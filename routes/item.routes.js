/**
 * Fichier : item.routes.js
 * Auteur  : Sami Abdelkhalek
 * Date    : Octobre 2025
 * Description :
 *  Contient les routes RESTful pour la gestion des items :
 *   - GET    /api/items         → Retourne la liste complète.
 *   - POST   /api/items         → Ajoute un nouvel item.
 *   - DELETE /api/items/id/:id  → Supprime un item par ID.
 *   - DELETE /api/items/name/:nom → Supprime un item par nom.
 *   - PUT    /api/items/:id     → Met à jour un item existant.
 *
 *  Chaque opération publie aussi un message MQTT
 *  afin d’assurer la synchronisation avec les modules externes.
 */

const { Router } = require('express');

module.exports = function buildItemsRouter(itemList, publish, broadcast) {
  const r = Router();

  // Liste
  r.get('/', (req, res) => {
    res.json(itemList.all());
  });

  // Ajout
  r.post('/', (req, res) => {
    const { nom, prix } = req.body || {};
    if (!nom || prix === undefined || prix === null || Number.isNaN(Number(prix))) {
      return res.status(400).json({ error: 'Champs requis: nom (string), prix (number)' });
    }
    const item = itemList.add({ nom: String(nom), prix: Number(prix) });

    publish('ITEM/WEB/NEW', {
      id: item.id,
      dateCreation: item.dateCreation,
      nom: item.nom,
      prix: item.prix
    });

    broadcast();
    res.status(201).json(item);// Retourne l'objet créé au client avec le code HTTP 201 (Created)
  });

  // Suppression par ID
  r.delete('/id/:id', (req, res) => {
    const id = Number(req.params.id);
    const ok = itemList.deleteById(id);
    if (!ok) {
      console.log(`[INFO] Suppression par ID impossible pour id=${id}`);
      return res.status(404).json({ error: `Aucun item avec id=${id}` });
    }
    publish('ITEM/WEB/DELETE/ID', { id });
    broadcast();
    res.json({ ok: true });
  });

  // Suppression par nom
  r.delete('/name/:nom', (req, res) => {
    const nom = String(req.params.nom);
    const removed = itemList.deleteByName(nom);
    if (!removed) {
      console.log(`[INFO] Suppression par nom impossible pour nom="${nom}"`);
      return res.status(404).json({ error: `Aucun item avec nom="${nom}"` });
    }
    publish('ITEM/WEB/DELETE/NAME', { nom });
    broadcast();
    res.json({ ok: true, removed });
  });

  // Modification
  r.put('/:id', (req, res) => {
    const id = Number(req.params.id);
    const { nom, prix } = req.body || {};
    const updated = itemList.update(id, { nom, prix });
    if (!updated) {
      return res.status(404).json({ error: `Aucun item avec id=${id}` });
    }
    publish('ITEM/WEB/UPDATE', { id: updated.id, nom: updated.nom, prix: updated.prix });
    broadcast();
    res.json(updated);
  });

  return r;
};
