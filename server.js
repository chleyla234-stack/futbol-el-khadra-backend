// -----------------------------------------------------------------------
// Petit serveur qui protège votre clé API-Sports.
// Le navigateur de l'utilisateur parle à CE serveur, jamais à API-Sports
// directement. La clé reste ici, côté serveur, invisible pour tout le monde.
// -----------------------------------------------------------------------
const express = require("express");
const cors = require("cors");

const app = express();
app.use(cors()); // autorise votre app front-end à appeler ce serveur

const API_KEY = process.env.API_SPORTS_KEY; // définie sur Render, jamais dans le code
const API_URL = "https://v3.football.api-sports.io";

if (!API_KEY) {
  console.warn("⚠️  API_SPORTS_KEY n'est pas définie. Configurez-la dans les variables d'environnement.");
}

async function callApiSports(path) {
  const res = await fetch(`${API_URL}${path}`, {
    headers: { "x-apisports-key": API_KEY },
  });
  if (!res.ok) throw new Error(`API-Sports a répondu ${res.status}`);
  return res.json();
}

// GET /api/leagues -> toutes les ligues
app.get("/api/leagues", async (req, res) => {
  try {
    const data = await callApiSports("/leagues");
    res.json(data.response || []);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Erreur récupération ligues" });
  }
});

// GET /api/teams?league=39&season=2024 -> équipes d'une ligue
app.get("/api/teams", async (req, res) => {
  const { league, season = 2024 } = req.query;
  if (!league) return res.status(400).json({ error: "Paramètre 'league' requis" });
  try {
    const data = await callApiSports(`/teams?league=${league}&season=${season}`);
    res.json(data.response || []);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Erreur récupération équipes" });
  }
});

// GET /api/squad?team=541 -> effectif d'une équipe (avec photos)
app.get("/api/squad", async (req, res) => {
  const { team } = req.query;
  if (!team) return res.status(400).json({ error: "Paramètre 'team' requis" });
  try {
    const data = await callApiSports(`/players/squads?team=${team}`);
    res.json(data.response?.[0]?.players || []);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Erreur récupération effectif" });
  }
});

// GET /api/player?id=276&season=2024 -> stats détaillées d'un joueur
app.get("/api/player", async (req, res) => {
  const { id, season = 2024 } = req.query;
  if (!id) return res.status(400).json({ error: "Paramètre 'id' requis" });
  try {
    const data = await callApiSports(`/players?id=${id}&season=${season}`);
    res.json(data.response?.[0] || null);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Erreur récupération stats joueur" });
  }
});

// GET /api/live -> tous les matchs en direct, tous championnats confondus
app.get("/api/live", async (req, res) => {
  try {
    const data = await callApiSports(`/fixtures?live=all`);
    res.json(data.response || []);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Erreur récupération matchs en direct" });
  }
});

// GET /api/fixtures?league=39&season=2024&last=10 -> derniers résultats d'une ligue
app.get("/api/fixtures", async (req, res) => {
  const { league, season = 2024, last = 10 } = req.query;
  if (!league) return res.status(400).json({ error: "Paramètre 'league' requis" });
  try {
    const data = await callApiSports(`/fixtures?league=${league}&season=${season}&last=${last}`);
    res.json(data.response || []);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Erreur récupération résultats" });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Serveur prêt sur le port ${PORT}`));
