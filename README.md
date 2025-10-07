/**
 * === RÉSUMÉ DES COMMANDES MQTT ===
 * 
 *
 * --- PUBLICATIONS (coté WEB) ---
 *  ITEM/WEB/NEW           -­> Envoi quand un nouvel item est ajouté via REST.
 *  ITEM/WEB/DELETE/ID     -­> Envoi quand un item est supprimé par ID.
 *  ITEM/WEB/DELETE/NAME   -­> Envoi quand un item est supprimé par nom.
 *  ITEM/WEB/UPDATE        -­> Envoi quand un item est modifié.
 *
 * --- SOUSCRIPTIONS (coté MODULE) ---
 *  ITEM/MODULE/NEW        → Reçoit une requête d’ajout d’item venant d’un module.
 *    { "nom": "pomme", "prix": 2.5 }
 *
 *  ITEM/MODULE/DELETE/ID  → Reçoit une requête de suppression par ID.
 *    { "id": 3 }
 *
 *  ITEM/MODULE/DELETE/NAME → Reçoit une requête de suppression par nom.
 *    { "nom": "pomme" }
 *
 *  ITEM/MODULE/UPDATE     → Reçoit une requête de modification d’un item.
 *    { "id": 3, "nom": "banane", "prix": 4.2 }
 *
 */
