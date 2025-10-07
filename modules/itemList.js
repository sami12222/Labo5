/**
 * Fichier : itemList.js
 * Auteur  : Sami Abdelkhalek
 * Date    : Octobre 2025
 * Description :
 *  Contient la classe ItemList pour la gestion d'une liste d'items.
 *  - add(item) : ajoute un nouvel item.
 *  - deleteById(id) : supprime un item par ID.
 *  - deleteByName(nom) : supprime un item par nom.
 *  - update(id, data) : modifie un item existant.
 *  - all() : retourne la liste complète.
 *
 * Utilisé par :
 *   - server.js (backend REST)
 *   - mqtt.js (MQTT broker)
 */

const Item = require('./item');

class ItemList {
  constructor() {
    this.items = [];
    this.nextId = 1;
  }

  all() {
    return [...this.items];
  }

  add({ nom, prix }) {
    const id = this.nextId++;
    const dateCreation = new Date();
    const item = new Item(id, nom, prix, dateCreation);
    this.items.push(item);
    return item;
  }

  findById(id) {
    id = Number(id);
    return this.items.find(i => i.id === id) || null;
  }

  deleteById(id) {
    id = Number(id);
    const before = this.items.length;
    this.items = this.items.filter(i => i.id !== id);
    return this.items.length !== before;
  }

  deleteByName(nom) {
    const idx = this.items.findIndex(i => i.nom.toLowerCase() === String(nom).toLowerCase());
    if (idx >= 0) {
      const [removed] = this.items.splice(idx, 1);
      return removed;
    }
    return null;
  }

  update(id, { nom, prix }) {
    const item = this.findById(id);
    if (!item) return null;
    if (typeof nom === 'string' && nom.length) item.nom = nom;
    if (prix !== undefined && prix !== null && !Number.isNaN(Number(prix))) item.prix = Number(prix);
    return item;
  }

  sortBy(field, dir = 'asc') {
    const m = dir === 'desc' ? -1 : 1;
    this.items.sort((a,b) => {
      let va = a[field];
      let vb = b[field];
      if (va instanceof Date) va = va.getTime();
      if (vb instanceof Date) vb = vb.getTime();
      if (typeof va === 'string') va = va.toLowerCase();
      if (typeof vb === 'string') vb = vb.toLowerCase();
      if (va < vb) return -1 * m;
      if (va > vb) return 1 * m;
      return 0;
    });
  }
}

module.exports = ItemList;