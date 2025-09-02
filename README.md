# Discord RPC Manager

Un gestionnaire web moderne pour créer et appliquer des Rich Presence Discord personnalisées.

## ✨ Fonctionnalités

- **Interface moderne** : Design inspiré de Discord avec glassmorphism et animations fluides
- **Configuration complète** : Tous les paramètres RPC supportés (nom, détails, état, images, boutons, etc.)
- **Preview en temps réel** : Aperçu instantané de votre Rich Presence
- **Multi-plateformes** : Support Xbox, Desktop et PlayStation 5
- **Sauvegarde automatique** : Configuration persistante dans le navigateur
- **API PHP robuste** : Backend sécurisé pour l'intégration Discord
- **Responsive design** : Compatible mobile, tablette et desktop

## 🚀 Installation

1. **Clonez ou téléchargez** les fichiers sur votre serveur web
2. **Configurez votre serveur** pour supporter PHP 7.4+ et mod_rewrite
3. **Créez le dossier configs** avec les permissions appropriées :
   ```bash
   mkdir configs
   chmod 755 configs
   ```
4. **Accédez à votre site** et commencez à configurer !

## 🎮 Utilisation

### 1. Authentification
- Récupérez votre token Discord depuis les DevTools (F12 → Network → Recherchez "Authorization")
- ⚠️ **Attention** : Ne partagez jamais votre token Discord !

### 2. Configuration RPC
- **Nom** : Le nom de votre application custom
- **Détails** : Description de ce que vous faites
- **État** : Votre statut actuel
- **Type d'activité** : Joue, Stream, Écoute, Regarde, Compétition
- **Plateforme** : Desktop, Xbox ou PS5

### 3. Personnalisation avancée
- **Images** : Grande et petite image avec textes au survol
- **Groupe** : Taille actuelle/maximale du groupe
- **Boutons** : Jusqu'à 2 boutons avec liens personnalisés
- **Temps** : Durée écoulée (format: 5h, 30m, 2h30m)
- **Stream** : Lien Twitch pour le type Stream

### 4. Application
- Vérifiez la preview en temps réel
- Cliquez sur "Appliquer la RPC"
- Votre Rich Presence sera active sur Discord !

## 🛠️ Architecture Technique

### Frontend
- **HTML5/CSS3** avec design system moderne
- **JavaScript vanilla** pour les interactions
- **LocalStorage** pour la persistance des configurations
- **Fetch API** pour les communications avec le backend

### Backend
- **PHP 7.4+** avec architecture orientée objet
- **API RESTful** avec gestion d'erreurs complète
- **Validation** et sanitisation des données
- **Logging** pour le debug et la maintenance

### Sécurité
- Protection CORS configurée
- Validation stricte des tokens Discord
- Sanitisation de tous les inputs utilisateur
- Gestion sécurisée des erreurs

## 📁 Structure des Fichiers

```
discord-rpc-manager/
├── index.html          # Interface principale
├── styles.css          # Styles et thème
├── script.js           # Logique frontend
├── api.php             # API backend
├── .htaccess           # Configuration serveur
├── README.md           # Documentation
└── configs/            # Configurations sauvées (créé auto)
```

## ⚠️ Important

1. **Token Discord** : Gardez votre token privé et sécurisé
2. **Limitations API** : Discord limite certaines actions via l'API REST
3. **WebSocket Gateway** : Pour une intégration complète, considérez Discord Gateway
4. **Rate Limiting** : Respectez les limites de taux de l'API Discord

## 🐛 Dépannage

### La RPC ne s'applique pas
- Vérifiez que votre token est valide
- Assurez-vous que Discord est ouvert
- Vérifiez les logs du serveur PHP

### Images ne s'affichent pas
- Utilisez des URLs HTTPS valides
- Vérifiez que les images sont accessibles publiquement
- Respectez les formats supportés (PNG, JPEG, GIF)

### Erreurs de CORS
- Vérifiez la configuration .htaccess
- Assurez-vous que mod_headers est activé
- Testez depuis le même domaine que le serveur

## 🤝 Contribution

Les contributions sont les bienvenues ! N'hésitez pas à :
- Signaler des bugs
- Proposer des améliorations
- Soumettre des pull requests
- Améliorer la documentation

## 📄 Licence

Ce projet est sous licence MIT. Voir le fichier LICENSE pour plus de détails.

## 🌟 Remerciements

Inspiré par l'application CustomRP originale et l'écosystème Discord.