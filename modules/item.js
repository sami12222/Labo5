/**
 * Fichier : item.js
 * Auteur  : Sami Abdelkhalek
 * Date    : Octobre 2025
 * Description :
 *  Représente la classe Item utilisée pour la gestion des produits.
 *  - Chaque item contient : id, nom, prix, dateCreation.
 *  - Sert de structure de base pour ItemList.
 */

class Item {
  constructor(id, nom, prix, dateCreation = new Date()) {
    this.id = id;
    this.nom = nom;
    this.prix = Number(prix);
    this.dateCreation = new Date(dateCreation);
  }
}

module.exports = Item;