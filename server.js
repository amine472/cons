const express = require("express");
const app = express();

app.use(express.urlencoded({ extended: true }));
app.use(express.json());

let consultations = [];
let tentativesConnexion = 0;
let estGele = false;
let geleJusqua = null;
const CODE_SECRET = "********"; // Masqué pour la sécurité

function getDateHeureActuelle() {
  const now = new Date();
  const options = {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false
  };
  return now.toLocaleDateString('fr-FR', options);
}

function getTempsRestantGele() {
  if (!estGele || !geleJusqua) return 0;
  return Math.max(0, Math.ceil((geleJusqua - Date.now()) / 1000 / 60));
}

// Styles modernes et épurés
const getStyles = () => `
<style>
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap');
  @import url('https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0/css/all.min.css');

  * {
    margin: 0;
    padding: 0;
    box-sizing: border-box;
  }

  body {
    font-family: 'Inter', sans-serif;
    background: #f5f5f5;
    color: #333;
    line-height: 1.6;
  }

  /* Layout principal */
  .app-container {
    max-width: 1400px;
    margin: 0 auto;
    padding: 20px;
  }

  /* Header moderne */
  .modern-header {
    background: white;
    border-radius: 16px;
    padding: 20px 30px;
    margin-bottom: 30px;
    box-shadow: 0 2px 8px rgba(0,0,0,0.04);
    display: flex;
    justify-content: space-between;
    align-items: center;
    flex-wrap: wrap;
    gap: 20px;
    border: 1px solid #eaeef2;
  }

  .logo-area {
    display: flex;
    align-items: center;
    gap: 20px;
  }

  .logo-simple {
    width: 50px;
    height: 50px;
    background: #2c3e50;
    border-radius: 12px;
    display: flex;
    align-items: center;
    justify-content: center;
    color: white;
    font-size: 24px;
    font-weight: 600;
  }

  .title-area h1 {
    font-size: 24px;
    font-weight: 600;
    color: #1e293b;
    margin-bottom: 4px;
  }

  .title-area p {
    font-size: 14px;
    color: #64748b;
    display: flex;
    align-items: center;
    gap: 6px;
  }

  .date-time {
    background: #f8fafc;
    padding: 12px 20px;
    border-radius: 40px;
    font-size: 14px;
    color: #475569;
    border: 1px solid #e2e8f0;
    display: flex;
    align-items: center;
    gap: 10px;
  }

  .date-time i {
    color: #3b82f6;
  }

  /* Cartes statistiques */
  .stats-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
    gap: 20px;
    margin-bottom: 30px;
  }

  .stat-card {
    background: white;
    border-radius: 16px;
    padding: 24px;
    box-shadow: 0 2px 8px rgba(0,0,0,0.04);
    border: 1px solid #eaeef2;
    transition: all 0.2s ease;
  }

  .stat-card:hover {
    transform: translateY(-2px);
    box-shadow: 0 8px 16px rgba(0,0,0,0.06);
  }

  .stat-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 16px;
  }

  .stat-icon {
    width: 48px;
    height: 48px;
    background: #f1f5f9;
    border-radius: 12px;
    display: flex;
    align-items: center;
    justify-content: center;
    color: #3b82f6;
    font-size: 20px;
  }

  .stat-value {
    font-size: 32px;
    font-weight: 600;
    color: #0f172a;
    margin-bottom: 4px;
  }

  .stat-label {
    font-size: 14px;
    color: #64748b;
  }

  /* Barre d'outils */
  .tools-bar {
    background: white;
    border-radius: 16px;
    padding: 20px;
    margin-bottom: 30px;
    border: 1px solid #eaeef2;
  }

  .search-section {
    display: flex;
    gap: 12px;
    flex-wrap: wrap;
    margin-bottom: 16px;
  }

  .search-input {
    flex: 1;
    min-width: 280px;
    padding: 14px 18px;
    border: 1px solid #e2e8f0;
    border-radius: 40px;
    font-size: 15px;
    transition: all 0.2s ease;
    background: #f8fafc;
  }

  .search-input:focus {
    outline: none;
    border-color: #3b82f6;
    background: white;
    box-shadow: 0 0 0 3px rgba(59,130,246,0.1);
  }

  .btn {
    padding: 14px 24px;
    border-radius: 40px;
    font-size: 14px;
    font-weight: 500;
    cursor: pointer;
    transition: all 0.2s ease;
    border: none;
    display: inline-flex;
    align-items: center;
    gap: 8px;
    background: white;
    border: 1px solid #e2e8f0;
    color: #475569;
  }

  .btn-primary {
    background: #3b82f6;
    color: white;
    border: none;
  }

  .btn-primary:hover {
    background: #2563eb;
    transform: translateY(-1px);
    box-shadow: 0 4px 12px rgba(59,130,246,0.2);
  }

  .btn-outline:hover {
    background: #f8fafc;
    border-color: #94a3b8;
  }

  /* Filtres */
  .filters-panel {
    background: #f8fafc;
    border-radius: 16px;
    padding: 20px;
    margin-top: 16px;
    border: 1px solid #e2e8f0;
    display: none;
  }

  .filters-panel.active {
    display: block;
  }

  .filters-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
    gap: 16px;
    margin-bottom: 16px;
  }

  .filter-item label {
    display: block;
    font-size: 13px;
    font-weight: 500;
    color: #475569;
    margin-bottom: 6px;
  }

  .filter-item input,
  .filter-item select {
    width: 100%;
    padding: 10px 12px;
    border: 1px solid #e2e8f0;
    border-radius: 8px;
    font-size: 14px;
    background: white;
  }

  .filter-item input:focus,
  .filter-item select:focus {
    outline: none;
    border-color: #3b82f6;
    box-shadow: 0 0 0 3px rgba(59,130,246,0.1);
  }

  /* Tableau */
  .table-container {
    background: white;
    border-radius: 16px;
    overflow: hidden;
    border: 1px solid #eaeef2;
    margin-bottom: 30px;
  }

  .data-table {
    width: 100%;
    border-collapse: collapse;
  }

  .data-table th {
    background: #f8fafc;
    padding: 18px 16px;
    text-align: left;
    font-weight: 600;
    font-size: 14px;
    color: #475569;
    border-bottom: 1px solid #e2e8f0;
    cursor: pointer;
  }

  .data-table th:hover {
    background: #f1f5f9;
  }

  .data-table td {
    padding: 16px;
    border-bottom: 1px solid #eaeef2;
    font-size: 14px;
    color: #334155;
  }

  .data-table tbody tr:hover {
    background: #f8fafc;
  }

  /* Badges */
  .badge {
    padding: 6px 12px;
    border-radius: 40px;
    font-size: 12px;
    font-weight: 500;
    display: inline-block;
  }

  .badge-success {
    background: #e6f7e6;
    color: #0a7e0a;
  }

  .badge-neutral {
    background: #f1f5f9;
    color: #475569;
  }

  .badge-warning {
    background: #fff3cd;
    color: #856404;
  }

  /* Actions */
  .action-buttons {
    display: flex;
    gap: 8px;
  }

  .action-btn {
    width: 36px;
    height: 36px;
    border-radius: 8px;
    border: 1px solid #e2e8f0;
    background: white;
    color: #64748b;
    cursor: pointer;
    transition: all 0.2s ease;
    display: inline-flex;
    align-items: center;
    justify-content: center;
  }

  .action-btn:hover {
    background: #f1f5f9;
    border-color: #94a3b8;
    color: #334155;
    transform: translateY(-1px);
  }

  /* Pagination */
  .pagination {
    display: flex;
    gap: 8px;
    justify-content: center;
    margin: 30px 0;
  }

  .page-btn {
    width: 40px;
    height: 40px;
    border-radius: 8px;
    border: 1px solid #e2e8f0;
    background: white;
    color: #475569;
    cursor: pointer;
    transition: all 0.2s ease;
    font-size: 14px;
  }

  .page-btn.active {
    background: #3b82f6;
    color: white;
    border-color: #3b82f6;
  }

  .page-btn:hover:not(.active) {
    background: #f1f5f9;
    border-color: #94a3b8;
  }

  /* Modal */
  .modal {
    display: none;
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background: rgba(0,0,0,0.5);
    backdrop-filter: blur(4px);
    align-items: center;
    justify-content: center;
    z-index: 1000;
  }

  .modal.active {
    display: flex;
  }

  .modal-content {
    background: white;
    border-radius: 24px;
    padding: 40px;
    max-width: 600px;
    width: 90%;
    max-height: 90vh;
    overflow-y: auto;
    box-shadow: 0 20px 40px rgba(0,0,0,0.1);
  }

  .modal-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 30px;
  }

  .modal-header h2 {
    font-size: 24px;
    font-weight: 600;
    color: #0f172a;
  }

  .modal-close {
    width: 40px;
    height: 40px;
    border-radius: 8px;
    border: 1px solid #e2e8f0;
    background: white;
    color: #64748b;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 20px;
  }

  .modal-close:hover {
    background: #f1f5f9;
  }

  /* Formulaire */
  .form-group {
    margin-bottom: 24px;
  }

  .form-group label {
    display: block;
    font-size: 14px;
    font-weight: 500;
    color: #334155;
    margin-bottom: 8px;
  }

  .form-control {
    width: 100%;
    padding: 12px 16px;
    border: 1px solid #e2e8f0;
    border-radius: 12px;
    font-size: 15px;
    transition: all 0.2s ease;
  }

  .form-control:focus {
    outline: none;
    border-color: #3b82f6;
    box-shadow: 0 0 0 3px rgba(59,130,246,0.1);
  }

  textarea.form-control {
    min-height: 100px;
    resize: vertical;
  }

  .radio-group {
    display: flex;
    gap: 24px;
    padding: 12px 16px;
    background: #f8fafc;
    border-radius: 12px;
  }

  .radio-group label {
    display: flex;
    align-items: center;
    gap: 8px;
    font-weight: 400;
    margin-bottom: 0;
  }

  /* Page de connexion */
  .login-page {
    min-height: 100vh;
    display: flex;
    align-items: center;
    justify-content: center;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    padding: 20px;
  }

  .login-card {
    background: white;
    border-radius: 24px;
    padding: 48px;
    max-width: 450px;
    width: 100%;
    box-shadow: 0 20px 40px rgba(0,0,0,0.1);
  }

  .login-header {
    text-align: center;
    margin-bottom: 32px;
  }

  .login-logo {
    width: 80px;
    height: 80px;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    border-radius: 20px;
    display: flex;
    align-items: center;
    justify-content: center;
    margin: 0 auto 20px;
    color: white;
    font-size: 32px;
  }

  .login-header h1 {
    font-size: 28px;
    color: #1e293b;
    margin-bottom: 8px;
  }

  .login-header p {
    color: #64748b;
    font-size: 14px;
  }

  .attempts-indicator {
    display: flex;
    gap: 12px;
    justify-content: center;
    margin: 24px 0;
  }

  .attempt-dot {
    width: 40px;
    height: 40px;
    border-radius: 50%;
    background: #f1f5f9;
    border: 2px solid #e2e8f0;
    transition: all 0.2s ease;
  }

  .attempt-dot.active {
    background: #3b82f6;
    border-color: #3b82f6;
  }

  .attempt-dot.used {
    background: #ef4444;
    border-color: #ef4444;
  }

  /* Toast notifications */
  .toast {
    position: fixed;
    bottom: 24px;
    right: 24px;
    background: white;
    border-radius: 12px;
    padding: 16px 24px;
    box-shadow: 0 10px 20px rgba(0,0,0,0.1);
    display: flex;
    align-items: center;
    gap: 12px;
    z-index: 1100;
    animation: slideIn 0.3s ease;
    border-left: 4px solid;
  }

  .toast.success { border-left-color: #10b981; }
  .toast.error { border-left-color: #ef4444; }
  .toast.info { border-left-color: #3b82f6; }

  @keyframes slideIn {
    from {
      transform: translateX(100%);
      opacity: 0;
    }
    to {
      transform: translateX(0);
      opacity: 1;
    }
  }

  /* Footer */
  .modern-footer {
    background: white;
    border-radius: 16px;
    padding: 24px;
    border: 1px solid #eaeef2;
    display: flex;
    justify-content: space-between;
    align-items: center;
    flex-wrap: wrap;
    gap: 16px;
    color: #64748b;
    font-size: 14px;
  }

  .footer-links {
    display: flex;
    gap: 24px;
  }

  .footer-links a {
    color: #64748b;
    text-decoration: none;
  }

  .footer-links a:hover {
    color: #3b82f6;
  }

  /* Responsive */
  @media (max-width: 768px) {
    .app-container {
      padding: 12px;
    }

    .modern-header {
      flex-direction: column;
      align-items: stretch;
    }

    .logo-area {
      flex-direction: column;
      text-align: center;
    }

    .search-section {
      flex-direction: column;
    }

    .stats-grid {
      grid-template-columns: 1fr;
    }

    .table-container {
      overflow-x: auto;
    }

    .data-table {
      min-width: 900px;
    }

    .modal-content {
      padding: 24px;
    }

    .login-card {
      padding: 32px;
    }
  }
</style>
`;

// Middleware
app.use((req, res, next) => {
  if (estGele && geleJusqua && Date.now() >= geleJusqua) {
    estGele = false;
    geleJusqua = null;
    tentativesConnexion = 0;
  }

  if (estGele && req.path !== '/') {
    return res.redirect('/');
  }
  
  next();
});

// Page de connexion
app.get("/", (req, res) => {
  const minutesRestants = getTempsRestantGele();
  
  if (estGele && minutesRestants > 0) {
    return res.send(`
    <!DOCTYPE html>
    <html lang="fr">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Système verrouillé - SARPI</title>
      ${getStyles()}
    </head>
    <body class="login-page">
      <div class="login-card">
        <div class="login-header">
          <div class="login-logo" style="background: #ef4444;">
            <i class="fas fa-lock"></i>
          </div>
          <h1>Accès temporairement verrouillé</h1>
          <p>Trop de tentatives de connexion échouées</p>
        </div>

        <div style="text-align: center; margin: 40px 0;">
          <div style="font-size: 48px; font-weight: 700; color: #1e293b;">${minutesRestants}:00</div>
          <p style="color: #64748b; margin-top: 12px;">minutes avant déverrouillage</p>
        </div>

        <div class="attempts-indicator">
          <div class="attempt-dot used"></div>
          <div class="attempt-dot used"></div>
          <div class="attempt-dot used"></div>
        </div>
      </div>

      <script>
        let minutes = ${minutesRestants};
        let secondes = 0;
        
        setInterval(() => {
          if (secondes === 0) {
            if (minutes === 0) {
              location.reload();
            } else {
              minutes--;
              secondes = 59;
            }
          } else {
            secondes--;
          }
          
          document.querySelector('div[style*="font-size: 48px"]').textContent = 
            \`\${minutes}:\${secondes.toString().padStart(2, '0')}\`;
        }, 1000);
      </script>
    </body>
    </html>
    `);
  }

  const tentativesRestantes = 3 - tentativesConnexion;
  
  res.send(`
<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Connexion - SARPI</title>
  ${getStyles()}
</head>
<body class="login-page">
  <div class="login-card">
    <div class="login-header">
      <div class="login-logo">
        <i class="fas fa-building"></i>
      </div>
      <h1>SARPI</h1>
      <p>Direction Régionale Hassi R'mel</p>
    </div>

    <div class="attempts-indicator">
      ${[1,2,3].map(i => `
        <div class="attempt-dot ${i <= tentativesRestantes ? 'active' : i > tentativesRestantes ? 'used' : ''}"></div>
      `).join('')}
    </div>

    <p style="text-align: center; margin-bottom: 24px; color: #64748b;">
      Tentatives restantes: <strong>${tentativesRestantes}</strong>
    </p>

    <form method="POST" action="/login">
      <div class="form-group">
        <label>Nom d'utilisateur</label>
        <input type="text" name="username" class="form-control" placeholder="admin" required>
      </div>
      
      <div class="form-group">
        <label>Mot de passe</label>
        <input type="password" name="password" class="form-control" placeholder="••••" required>
      </div>

      <button type="submit" class="btn btn-primary" style="width: 100%; justify-content: center;">
        <i class="fas fa-sign-in-alt"></i>
        Se connecter
      </button>
    </form>

    <p style="text-align: center; margin-top: 24px; color: #94a3b8; font-size: 13px;">
      <i class="fas fa-info-circle"></i>
      Accès réservé au personnel autorisé
    </p>
  </div>
</body>
</html>
  `);
});

// Traitement de la connexion
app.post("/login", (req, res) => {
  if (estGele) return res.redirect("/");

  const { username, password } = req.body;
  
  if (username === "admin" && password === "0000") {
    tentativesConnexion = 0;
    return res.redirect("/consultations");
  }
  
  tentativesConnexion++;
  
  if (tentativesConnexion >= 3) {
    estGele = true;
    geleJusqua = Date.now() + (60 * 60 * 1000);
    return res.redirect("/");
  }
  
  res.send(`
  <!DOCTYPE html>
  <html lang="fr">
  <head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Erreur de connexion - SARPI</title>
    ${getStyles()}
  </head>
  <body class="login-page">
    <div class="login-card">
      <div class="login-header">
        <div class="login-logo" style="background: #ef4444;">
          <i class="fas fa-exclamation-triangle"></i>
        </div>
        <h1>Identifiants incorrects</h1>
        <p style="color: #64748b;">Veuillez réessayer</p>
      </div>

      <p style="text-align: center; margin: 32px 0; color: #1e293b; font-size: 18px;">
        Tentatives restantes: <strong style="color: #ef4444;">${3 - tentativesConnexion}</strong>
      </p>

      <a href="/" class="btn btn-primary" style="width: 100%; justify-content: center; text-decoration: none;">
        <i class="fas fa-redo-alt"></i>
        Réessayer
      </a>
    </div>
  </body>
  </html>
  `);
});

// Page principale des consultations
app.get("/consultations", (req, res) => {
  const totalConsultations = consultations.length;
  const consultationsAvecOffres = consultations.filter(c => c.nombreOffres > 0).length;
  const consultationsSansOffres = totalConsultations - consultationsAvecOffres;
  const chargesUniques = new Set(consultations.map(c => c.charge)).size;
  
  let lignes = consultations.map((c, i) => `
<tr>
  <td>#${c.numero}</td>
  <td>${c.designation.length > 60 ? c.designation.substring(0,60) + '...' : c.designation}</td>
  <td>${new Date(c.dateLancement).toLocaleDateString('fr-FR')}</td>
  <td>${new Date(c.dateRemise).toLocaleDateString('fr-FR')}</td>
  <td>
    <span class="badge ${c.prorogation === 'OUI' ? 'badge-warning' : 'badge-neutral'}">
      ${c.prorogation || 'NON'}
    </span>
  </td>
  <td>
    <span class="badge ${c.nombreOffres > 0 ? 'badge-success' : 'badge-neutral'}">
      ${c.nombreOffres || 0}
    </span>
  </td>
  <td>${c.charge}</td>
  <td>
    <div class="action-buttons">
      <button class="action-btn" onclick="voirConsultation(${i})"><i class="fas fa-eye"></i></button>
      <button class="action-btn" onclick="modifierConsultation(${i})"><i class="fas fa-edit"></i></button>
      <button class="action-btn" onclick="supprimerConsultation(${i})"><i class="fas fa-trash"></i></button>
    </div>
  </td>
</tr>
`).join("");

  if (!consultations.length) {
    lignes = `<tr><td colspan="8" style="text-align: center; padding: 60px;">
      <i class="fas fa-folder-open" style="font-size: 48px; color: #94a3b8; margin-bottom: 16px;"></i>
      <p style="color: #64748b;">Aucune consultation enregistrée</p>
    </td></tr>`;
  }

  res.send(`
<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Consultations - SARPI</title>
  ${getStyles()}
</head>
<body>
  <!-- Modal ajout/modification -->
  <div class="modal" id="consultationModal">
    <div class="modal-content">
      <div class="modal-header">
        <h2 id="modalTitre">Nouvelle consultation</h2>
        <button class="modal-close" onclick="fermerModal()">&times;</button>
      </div>
      
      <form id="consultationForm" method="POST" action="/add" onsubmit="return handleSubmit(event)">
        <input type="hidden" name="id" id="consultationId">
        <input type="hidden" name="secretCode" id="secretCode">
        
        <div class="form-group">
          <label>Numéro de consultation</label>
          <input type="number" name="numero" id="numero" class="form-control" required>
        </div>
        
        <div class="form-group">
          <label>Désignation de la prestation</label>
          <textarea name="designation" id="designation" class="form-control" rows="3" required></textarea>
        </div>
        
        <div class="form-group">
          <label>Date de lancement</label>
          <input type="date" name="dateLancement" id="dateLancement" class="form-control" required>
        </div>
        
        <div class="form-group">
          <label>Date limite de remise</label>
          <input type="date" name="dateRemise" id="dateRemise" class="form-control" required>
        </div>
        
        <div class="form-group">
          <label>Prorogation</label>
          <div class="radio-group">
            <label>
              <input type="radio" name="prorogation" value="NON" checked> Sans prorogation
            </label>
            <label>
              <input type="radio" name="prorogation" value="OUI"> Avec prorogation
            </label>
          </div>
        </div>
        
        <div class="form-group">
          <label>Nombre d'offres</label>
          <input type="number" name="nombreOffres" id="nombreOffres" class="form-control" min="0" value="0">
        </div>
        
        <div class="form-group">
          <label>Chargé(e) du dossier</label>
          <select name="charge" id="charge" class="form-control" required>
            <option value="">Sélectionner</option>
            <option value="OULD HAMOUDA DHEHBIYA">OULD HAMOUDA DHEHBIYA</option>
            <option value="FAID KAMEL">FAID KAMEL</option>
            <option value="MESSAHEL ABDELDJALIL">MESSAHEL ABDELDJALIL</option>
            <option value="MEGAMEZ ABDALLAH">MEGAMEZ ABDALLAH</option>
            <option value="CHELGHOUM HAMZA">CHELGHOUM HAMZA</option>
            <option value="DAOUADI BELKACEM">DAOUADI BELKACEM</option>
            <option value="KEDAID AHMED">KEDAID AHMED</option>
          </select>
        </div>
        
        <div style="display: flex; gap: 12px; margin-top: 32px;">
          <button type="submit" class="btn btn-primary" style="flex: 1; justify-content: center;">
            <i class="fas fa-save"></i> Enregistrer
          </button>
          <button type="button" class="btn btn-outline" style="flex: 1; justify-content: center;" onclick="fermerModal()">
            <i class="fas fa-times"></i> Annuler
          </button>
        </div>
      </form>
    </div>
  </div>

  <!-- Modal visualisation -->
  <div class="modal" id="viewModal">
    <div class="modal-content">
      <div class="modal-header">
        <h2>Détails de la consultation</h2>
        <button class="modal-close" onclick="fermerViewModal()">&times;</button>
      </div>
      <div id="viewContenu" style="line-height: 2.4; color: #334155;"></div>
      <button class="btn btn-outline" style="width: 100%; margin-top: 24px; justify-content: center;" onclick="fermerViewModal()">
        <i class="fas fa-check"></i> Fermer
      </button>
    </div>
  </div>

  <div class="app-container">
    <!-- Header -->
    <header class="modern-header">
      <div class="logo-area">
        <div class="logo-simple">
          <span>S</span>
        </div>
        <div class="title-area">
          <h1>SARPI Spa</h1>
          <p>
            <i class="fas fa-map-marker-alt"></i>
            Direction Régionale Hassi R'mel
          </p>
        </div>
      </div>
      
      <div class="date-time">
        <i class="far fa-clock"></i>
        <span id="horloge">${getDateHeureActuelle()}</span>
      </div>
    </header>

    <!-- Statistiques -->
    <div class="stats-grid">
      <div class="stat-card">
        <div class="stat-header">
          <div class="stat-icon">
            <i class="fas fa-folder-open"></i>
          </div>
        </div>
        <div class="stat-value">${totalConsultations}</div>
        <div class="stat-label">Total consultations</div>
      </div>
      
      <div class="stat-card">
        <div class="stat-header">
          <div class="stat-icon">
            <i class="fas fa-check-circle"></i>
          </div>
        </div>
        <div class="stat-value">${consultationsAvecOffres}</div>
        <div class="stat-label">Avec offres</div>
      </div>
      
      <div class="stat-card">
        <div class="stat-header">
          <div class="stat-icon">
            <i class="fas fa-times-circle"></i>
          </div>
        </div>
        <div class="stat-value">${consultationsSansOffres}</div>
        <div class="stat-label">Sans offres</div>
      </div>
      
      <div class="stat-card">
        <div class="stat-header">
          <div class="stat-icon">
            <i class="fas fa-users"></i>
          </div>
        </div>
        <div class="stat-value">${chargesUniques}</div>
        <div class="stat-label">Chargés actifs</div>
      </div>
    </div>

    <!-- Outils -->
    <div class="tools-bar">
      <div class="search-section">
        <input type="text" class="search-input" id="rechercheInput" placeholder="Rechercher par numéro, désignation ou chargé...">
        <button class="btn btn-primary" onclick="afficherAjoutModal()">
          <i class="fas fa-plus"></i> Ajouter
        </button>
        <button class="btn btn-outline" onclick="toggleFiltres()">
          <i class="fas fa-filter"></i> Filtres
        </button>
        <button class="btn btn-outline" onclick="exporterTableau()">
          <i class="fas fa-download"></i> Exporter
        </button>
      </div>

      <!-- Filtres -->
      <div class="filters-panel" id="filtresPanel">
        <div class="filters-grid">
          <div class="filter-item">
            <label>Date lancement</label>
            <input type="date" id="filtreDateLancement">
          </div>
          <div class="filter-item">
            <label>Date remise</label>
            <input type="date" id="filtreDateRemise">
          </div>
          <div class="filter-item">
            <label>Chargé</label>
            <select id="filtreCharge">
              <option value="">Tous</option>
              <option value="OULD HAMOUDA DHEHBIYA">OULD HAMOUDA DHEHBIYA</option>
              <option value="FAID KAMEL">FAID KAMEL</option>
              <option value="MESSAHEL ABDELDJALIL">MESSAHEL ABDELDJALIL</option>
              <option value="MEGAMEZ ABDALLAH">MEGAMEZ ABDALLAH</option>
              <option value="CHELGHOUM HAMZA">CHELGHOUM HAMZA</option>
              <option value="DAOUADI BELKACEM">DAOUADI BELKACEM</option>
              <option value="KEDAID AHMED">KEDAID AHMED</option>
            </select>
          </div>
          <div class="filter-item">
            <label>Prorogation</label>
            <select id="filtreProrogation">
              <option value="">Tous</option>
              <option value="OUI">Avec prorogation</option>
              <option value="NON">Sans prorogation</option>
            </select>
          </div>
        </div>
        <div style="display: flex; gap: 12px;">
          <button class="btn btn-primary" onclick="appliquerFiltres()">
            <i class="fas fa-check"></i> Appliquer
          </button>
          <button class="btn btn-outline" onclick="reinitialiserFiltres()">
            <i class="fas fa-undo"></i> Réinitialiser
          </button>
        </div>
      </div>
    </div>

    <!-- Tableau -->
    <div class="table-container">
      <table class="data-table" id="consultationsTable">
        <thead>
          <tr>
            <th onclick="trierTableau(0)">N° <i class="fas fa-sort"></i></th>
            <th onclick="trierTableau(1)">Désignation <i class="fas fa-sort"></i></th>
            <th onclick="trierTableau(2)">Lancement <i class="fas fa-sort"></i></th>
            <th onclick="trierTableau(3)">Remise <i class="fas fa-sort"></i></th>
            <th onclick="trierTableau(4)">Prorogation <i class="fas fa-sort"></i></th>
            <th onclick="trierTableau(5)">Offres <i class="fas fa-sort"></i></th>
            <th onclick="trierTableau(6)">Chargé <i class="fas fa-sort"></i></th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody id="tableBody">
          ${lignes}
        </tbody>
      </table>
    </div>

    <!-- Pagination -->
    <div class="pagination" id="pagination"></div>

    <!-- Footer -->
    <footer class="modern-footer">
      <div>
        <i class="far fa-copyright"></i> 2025 SARPI Spa - Tous droits réservés
      </div>
      
      <div class="footer-links">
        <a href="#">Mentions légales</a>
        <a href="#">Confidentialité</a>
        <a href="#">Contact</a>
      </div>
      
      <div>
        Design par <strong>ABDELHAKEM LAMINE</strong>
      </div>
    </footer>
  </div>

  <script>
    let editId = null;
    let pageCourante = 1;
    const itemsParPage = 10;
    const consultations = ${JSON.stringify(consultations)};

    // Mise à jour horloge
    function mettreJourHorloge() {
      const now = new Date();
      document.getElementById('horloge').textContent = now.toLocaleDateString('fr-FR', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
      });
    }
    setInterval(mettreJourHorloge, 1000);

    // Gestion modals
    function afficherAjoutModal() {
      document.getElementById('modalTitre').textContent = 'Nouvelle consultation';
      document.getElementById('consultationForm').reset();
      document.getElementById('consultationId').value = '';
      editId = null;
      document.getElementById('consultationModal').classList.add('active');
    }

    function fermerModal() {
      document.getElementById('consultationModal').classList.remove('active');
    }

    function fermerViewModal() {
      document.getElementById('viewModal').classList.remove('active');
    }

    function voirConsultation(index) {
      const c = consultations[index];
      const contenu = document.getElementById('viewContenu');
      contenu.innerHTML = \`
        <p><i class="fas fa-hashtag" style="color: #3b82f6; width: 30px;"></i> <strong>Numéro:</strong> \${c.numero}</p>
        <p><i class="fas fa-align-left" style="color: #3b82f6; width: 30px;"></i> <strong>Désignation:</strong> \${c.designation}</p>
        <p><i class="fas fa-calendar-plus" style="color: #3b82f6; width: 30px;"></i> <strong>Date lancement:</strong> \${new Date(c.dateLancement).toLocaleDateString('fr-FR')}</p>
        <p><i class="fas fa-calendar-check" style="color: #3b82f6; width: 30px;"></i> <strong>Date remise:</strong> \${new Date(c.dateRemise).toLocaleDateString('fr-FR')}</p>
        <p><i class="fas fa-clock" style="color: #3b82f6; width: 30px;"></i> <strong>Prorogation:</strong> \${c.prorogation || 'NON'}</p>
        <p><i class="fas fa-chart-bar" style="color: #3b82f6; width: 30px;"></i> <strong>Nombre d'offres:</strong> \${c.nombreOffres || 0}</p>
        <p><i class="fas fa-user-tie" style="color: #3b82f6; width: 30px;"></i> <strong>Chargé(e):</strong> \${c.charge}</p>
      \`;
      document.getElementById('viewModal').classList.add('active');
    }

    function modifierConsultation(index) {
      const secret = prompt('Code secret (8 chiffres):');
      if (secret !== '2026') {
        afficherToast('Code secret incorrect', 'error');
        return;
      }
      
      const c = consultations[index];
      document.getElementById('modalTitre').textContent = 'Modifier la consultation';
      document.getElementById('consultationId').value = index;
      document.getElementById('numero').value = c.numero;
      document.getElementById('designation').value = c.designation;
      document.getElementById('dateLancement').value = c.dateLancement;
      document.getElementById('dateRemise').value = c.dateRemise;
      document.querySelector(\`input[name="prorogation"][value="\${c.prorogation || 'NON'}"]\`).checked = true;
      document.getElementById('nombreOffres').value = c.nombreOffres || 0;
      document.getElementById('charge').value = c.charge;
      document.getElementById('consultationModal').classList.add('active');
    }

    function supprimerConsultation(index) {
      const secret = prompt('Code secret (8 chiffres):');
      if (secret !== '2026') {
        afficherToast('Code secret incorrect', 'error');
        return;
      }
      
      if (confirm('Êtes-vous sûr de vouloir supprimer cette consultation ?')) {
        window.location.href = '/delete/' + index + '?secretCode=' + secret;
      }
    }

    function handleSubmit(event) {
      event.preventDefault();
      const secret = prompt('Code secret (8 chiffres):');
      
      if (secret !== '2026') {
        afficherToast('Code secret incorrect', 'error');
        return false;
      }
      
      document.getElementById('secretCode').value = secret;
      const id = document.getElementById('consultationId').value;
      
      if (id) {
        document.getElementById('consultationForm').action = '/update/' + id;
      }
      
      document.getElementById('consultationForm').submit();
      return false;
    }

    // Filtres
    function toggleFiltres() {
      document.getElementById('filtresPanel').classList.toggle('active');
    }

    function appliquerFiltres() {
      const dateLancement = document.getElementById('filtreDateLancement').value;
      const dateRemise = document.getElementById('filtreDateRemise').value;
      const charge = document.getElementById('filtreCharge').value;
      const prorogation = document.getElementById('filtreProrogation').value;
      
      afficherToast('Filtres appliqués', 'success');
      document.getElementById('filtresPanel').classList.remove('active');
    }

    function reinitialiserFiltres() {
      document.getElementById('filtreDateLancement').value = '';
      document.getElementById('filtreDateRemise').value = '';
      document.getElementById('filtreCharge').value = '';
      document.getElementById('filtreProrogation').value = '';
      
      afficherToast('Filtres réinitialisés', 'info');
      document.getElementById('filtresPanel').classList.remove('active');
    }

    // Recherche en temps réel
    document.getElementById('rechercheInput').addEventListener('keyup', function() {
      const recherche = this.value.toLowerCase();
      const lignes = document.querySelectorAll('#tableBody tr');
      
      lignes.forEach(ligne => {
        const texte = ligne.textContent.toLowerCase();
        ligne.style.display = texte.includes(recherche) ? '' : 'none';
      });
    });

    // Tri du tableau
    function trierTableau(colonne) {
      const table = document.getElementById('consultationsTable');
      const tbody = table.tBodies[0];
      const lignes = Array.from(tbody.rows);
      
      const triees = lignes.sort((a, b) => {
        let aVal = a.cells[colonne].textContent;
        let bVal = b.cells[colonne].textContent;
        
        if (colonne === 2 || colonne === 3) {
          aVal = new Date(aVal.split('/').reverse().join('-'));
          bVal = new Date(bVal.split('/').reverse().join('-'));
        } else if (colonne === 0 || colonne === 5) {
          aVal = parseInt(aVal.replace(/[^0-9]/g, '')) || 0;
          bVal = parseInt(bVal.replace(/[^0-9]/g, '')) || 0;
        }
        
        if (aVal < bVal) return -1;
        if (aVal > bVal) return 1;
        return 0;
      });
      
      tbody.append(...triees);
      afficherToast('Tableau trié', 'info');
    }

    // Export
    function exporterTableau() {
      let csv = "Numéro,Désignation,Date lancement,Date remise,Prorogation,Offres,Chargé(e)\\n";
      
      consultations.forEach(c => {
        csv += \`\${c.numero},"\${c.designation.replace(/"/g, '""')}",\${c.dateLancement},\${c.dateRemise},\${c.prorogation || 'NON'},\${c.nombreOffres || 0},\${c.charge}\\n\`;
      });
      
      const blob = new Blob(["\\uFEFF" + csv], { type: 'text/csv;charset=utf-8;' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'consultations.csv';
      a.click();
      window.URL.revokeObjectURL(url);
      
      afficherToast('Export réussi', 'success');
    }

    // Toast
    function afficherToast(message, type = 'info') {
      const toast = document.createElement('div');
      toast.className = 'toast ' + type;
      
      let icone = 'info-circle';
      if (type === 'success') icone = 'check-circle';
      if (type === 'error') icone = 'exclamation-circle';
      
      toast.innerHTML = \`<i class="fas fa-\${icone}"></i> \${message}\`;
      document.body.appendChild(toast);
      
      setTimeout(() => {
        toast.remove();
      }, 3000);
    }
  </script>
</body>
</html>
  `);
});

// Routes API (inchangées)
app.post("/add", (req, res) => {
  const { numero, designation, dateLancement, dateRemise, prorogation, nombreOffres, charge, secretCode } = req.body;
  
  if (secretCode !== "2026") {
    return res.redirect("/consultations?error=code_invalide");
  }
  
  consultations.push({
    numero,
    designation,
    dateLancement,
    dateRemise,
    prorogation,
    nombreOffres: nombreOffres || 0,
    charge
  });
  
  res.redirect("/consultations");
});

app.post("/update/:i", (req, res) => {
  const { numero, designation, dateLancement, dateRemise, prorogation, nombreOffres, charge, secretCode } = req.body;
  
  if (secretCode !== "2026") {
    return res.redirect("/consultations?error=code_invalide");
  }
  
  consultations[req.params.i] = {
    numero,
    designation,
    dateLancement,
    dateRemise,
    prorogation,
    nombreOffres: nombreOffres || 0,
    charge
  };
  
  res.redirect("/consultations");
});

app.get("/delete/:i", (req, res) => {
  const secretCode = req.query.secretCode;
  
  if (secretCode !== "2026") {
    return res.redirect("/consultations?error=code_invalide");
  }
  
  consultations.splice(req.params.i, 1);
  res.redirect("/consultations");
});

// Démarrage du serveur
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`\x1b[34m%s\x1b[0m`, `🚀 SARPI - Système de gestion`);
  console.log(`\x1b[34m%s\x1b[0m`, `📡 Serveur démarré sur http://localhost:${PORT}`);
  console.log(`\x1b[34m%s\x1b[0m`, `🔒 Code secret: ********`);
  console.log(`\x1b[34m%s\x1b[0m`, `✨ Design par ABDELHAKEM LAMINE`);
});