# Dream XI

Application web pour composer son onze de départ idéal en respectant un budget
et une formation. Elle sert de support à un pipeline CI/CD complet
(mini projet DevOps).

**[Lire le rapport complet (PDF)](rapport/Rapport_Dream_XI.pdf)** : architecture, schéma du pipeline, rôle de chaque outil et procédure d'exécution.

Les joueurs sont réels (années 2010) ; les notes et les prix sont inventés pour le jeu.

## Où trouver chaque livrable

| Livrable | Emplacement |
|---|---|
| Rapport et documentation technique | [`rapport/Rapport_Dream_XI.pdf`](rapport/Rapport_Dream_XI.pdf) |
| Pipeline Jenkins | [`Jenkinsfile`](Jenkinsfile) |
| Dockerfiles | [`backend/Dockerfile`](backend/Dockerfile), [`frontend/Dockerfile`](frontend/Dockerfile) |
| Docker Compose | [`docker-compose.yml`](docker-compose.yml) |
| GitHub Actions | [`.github/workflows/ci.yml`](.github/workflows/ci.yml) |
| Dependabot | [`.github/dependabot.yml`](.github/dependabot.yml) |
| Ansible | [`ansible/`](ansible) |
| Images publiées | [backend](https://hub.docker.com/r/achraf22dev/dream-xi-backend), [frontend](https://hub.docker.com/r/achraf22dev/dream-xi-frontend) |
| Qualité du code | [SonarQube Cloud](https://sonarcloud.io/project/overview?id=achraf22-dev_dream-xi-devops) |

## Architecture

| Composant | Technologie | Dossier |
|---|---|---|
| Frontend | React | `frontend/` |
| Backend (API REST) | Node.js | `backend/` |
| Base de données | MySQL | conteneur dédié |
| Déploiement | Ansible + Docker Compose | `ansible/` |

Chaque composant s'exécute dans un conteneur Docker distinct.

## Lancer l'application

1. Copier `.env.example` vers `.env` et y choisir deux mots de passe.
2. Lancer `docker compose up -d --build`.
3. Ouvrir <http://127.0.0.1:8088>.

## Outils du pipeline

GitHub, GitHub Actions, Dependabot, Jenkins, Docker, Docker Compose,
SonarQube Cloud, Slack et Ansible.

## Webhook GitHub vers Jenkins

Jenkins tourne en local : ngrok lui transmet les webhooks de GitHub. La règle
`ngrok/webhook-only.yml` n'expose que `/github-webhook/`, le reste de Jenkins
est refusé. À lancer depuis la racine du projet :

```
ngrok http 8080 --traffic-policy-file ngrok/webhook-only.yml
```
