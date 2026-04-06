// ============================================
// EDUPATH AI PRO - FULLY FUNCTIONAL WITH FIREBASE
// Authentication, Dashboard, Auto-sync, All features working
// ============================================

// ---------- FIREBASE CONFIG (REPLACE WITH YOUR OWN) ----------
// Go to Firebase Console > Project Settings > General > Your apps > Firebase SDK snippet > Config
const firebaseConfig = {
  apiKey: "AIzaSyAutJOuJvavEKZcP51UIU0GKIiDqZPm2vE",
  authDomain: "edupathai-32c08.firebaseapp.com",
  projectId: "edupathai-32c08",
  storageBucket: "edupathai-32c08.firebasestorage.app",
  messagingSenderId: "326130398810",
  appId: "1:326130398810:web:1cb4c3f82ea5929e200a63",
  measurementId: "G-PKD3LH6EH4"
};

// Initialize Firebase
firebase.initializeApp(firebaseConfig);
const auth = firebase.auth();
const db = firebase.firestore();

// ---------- GLOBAL DATA ----------
let currentUser = null;
let currentReportData = null;
let currentUserData = null;
let userDocRef = null;

// Options data
const skillOptions = ['Python','JavaScript','Java','C++','HTML/CSS','React','Node.js','Data Analysis','Machine Learning','SQL','Cloud Computing','DevOps','Project Management','Communication','Leadership','Writing','Design','Sales','Customer Service','Accounting','Research','Teaching'];
const interestOptions = ['Solving complex problems','Working with data','Building things','Designing visuals','Helping people','Teaching others','Leading teams','Analyzing systems','Creating art','Writing content','Managing projects','Researching topics'];
const workPrefOptions = ['Remote work','Flexible hours','Team collaboration','Independent work','Fast-paced environment','Stable routine','Creative freedom','Clear structure','Work-life balance','High salary priority'];
const hobbiesOptions = ['Reading','Writing','Painting','Music','Sports','Gaming','Coding','Volunteering','Travel','Photography','Cooking','Gardening','Chess','Debate','Dance','Yoga','Hiking','Board games','Podcasts','Blogging'];

// Psychology mapping
const hobbyTraits = {
    'Reading':'Analytical','Writing':'Creative','Painting':'Artistic','Music':'Creative','Sports':'Competitive','Gaming':'Strategic','Coding':'Logical','Volunteering':'Empathetic','Travel':'Adventurous','Photography':'Observant','Cooking':'Creative','Gardening':'Patient','Chess':'Strategic','Debate':'Persuasive','Dance':'Expressive','Yoga':'Mindful','Hiking':'Adventurous','Board games':'Social','Podcasts':'Curious','Blogging':'Communicative'
};

const verifiedCareers = {
    'Python': { careers: ['Python Developer', 'Data Scientist', 'AI Engineer'], salary: '8-20 LPA', demand: 'Very High', growth: 32 },
    'JavaScript': { careers: ['Frontend Developer', 'Full Stack Developer'], salary: '6-15 LPA', demand: 'Very High', growth: 25 },
    'Data Analysis': { careers: ['Data Analyst', 'BI Analyst'], salary: '6-18 LPA', demand: 'High', growth: 28 },
    'Machine Learning': { careers: ['ML Engineer', 'AI Researcher'], salary: '12-30 LPA', demand: 'Very High', growth: 45 },
    'Project Management': { careers: ['Project Manager', 'Product Owner'], salary: '10-25 LPA', demand: 'High', growth: 18 },
    'Communication': { careers: ['Business Development', 'Customer Success'], salary: '5-15 LPA', demand: 'High', growth: 15 },
    'Design': { careers: ['UI/UX Designer', 'Product Designer'], salary: '5-12 LPA', demand: 'High', growth: 28 },
    'SQL': { careers: ['Data Analyst', 'Database Admin'], salary: '6-15 LPA', demand: 'High', growth: 20 }
};

// ---------- UTILITIES ----------
function showToast(msg) { const t = document.getElementById('toast'); document.getElementById('toastMsg').innerText = msg; t.style.display = 'flex'; setTimeout(() => t.style.display = 'none', 3000); }
function showLoading(text) { const o = document.getElementById('loadingOverlay'); document.querySelector('#loadingOverlay .loading-text').innerText = text || 'Loading...'; o.style.display = 'flex'; }
function hideLoading() { document.getElementById('loadingOverlay').style.display = 'none'; }

// ---------- POPULATE OPTIONS ----------
function populateOptions() {
    document.getElementById('skillsOptions').innerHTML = skillOptions.map(s => `<label class="option-checkbox"><input type="checkbox" name="skills" value="${s}"><span>${s}</span></label>`).join('');
    document.getElementById('interestsOptions').innerHTML = interestOptions.map(i => `<label class="option-checkbox"><input type="checkbox" name="interests" value="${i}"><span>${i}</span></label>`).join('');
    document.getElementById('workPrefsOptions').innerHTML = workPrefOptions.map(p => `<label class="option-checkbox"><input type="checkbox" name="workPrefs" value="${p}"><span>${p}</span></label>`).join('');
    document.getElementById('hobbiesOptions').innerHTML = hobbiesOptions.map(h => `<label class="option-checkbox"><input type="checkbox" name="hobbies" value="${h}"><span>${h}</span></label>`).join('');
}

// ---------- COLLECT USER DATA ----------
function collectUserData() {
    return {
        skills: Array.from(document.querySelectorAll('input[name="skills"]:checked')).map(cb=>cb.value),
        customSkills: document.getElementById('customSkill').value.trim() ? [document.getElementById('customSkill').value.trim()] : [],
        interests: Array.from(document.querySelectorAll('input[name="interests"]:checked')).map(cb=>cb.value),
        customInterests: document.getElementById('customInterest').value.trim() ? [document.getElementById('customInterest').value.trim()] : [],
        hobbies: Array.from(document.querySelectorAll('input[name="hobbies"]:checked')).map(cb=>cb.value),
        customHobbies: document.getElementById('customHobby').value.trim() ? [document.getElementById('customHobby').value.trim()] : [],
        workPrefs: Array.from(document.querySelectorAll('input[name="workPrefs"]:checked')).map(cb=>cb.value),
        customPrefs: document.getElementById('customPref').value.trim() ? [document.getElementById('customPref').value.trim()] : [],
        education: document.getElementById('education').value,
        location: document.getElementById('location').value,
        careerGoal: document.getElementById('careerGoal').value,
        customGoal: document.getElementById('customGoal').value.trim(),
        timestamp: new Date().toISOString()
    };
}

// ---------- PSYCHOLOGY ANALYSIS ----------
function analyzePsychology(hobbies) {
    if(!hobbies.length) return 'Balanced personality.';
    const traits = [...new Set(hobbies.map(h=>hobbyTraits[h]).filter(t=>t))];
    if(traits.includes('Analytical') && traits.includes('Strategic')) return 'Analytical and strategic thinker.';
    if(traits.includes('Creative')) return 'Highly creative and imaginative.';
    if(traits.includes('Empathetic')) return 'Empathetic and people-oriented.';
    if(traits.includes('Adventurous')) return 'Adventurous and curious.';
    if(traits.includes('Competitive')) return 'Competitive and team-oriented.';
    return 'Well-rounded with diverse interests.';
}

// ---------- PREDICTION ----------
function predictCareers(userData) {
    const careerScores = {};
    const allSkills = [...userData.skills, ...userData.customSkills];
    allSkills.forEach(skill => {
        if(verifiedCareers[skill]) {
            verifiedCareers[skill].careers.forEach(career => {
                if(!careerScores[career]) careerScores[career] = { score:0, salary:verifiedCareers[skill].salary, demand:verifiedCareers[skill].demand, growth:verifiedCareers[skill].growth };
                careerScores[career].score += 15;
            });
        }
    });
    userData.interests.forEach(interest => {
        if(interest.includes('solving')||interest.includes('data')) ['Data Scientist','Software Engineer','Business Analyst'].forEach(c=>{ if(careerScores[c]) careerScores[c].score+=10; else careerScores[c]={score:10, salary:'6-18 LPA', demand:'High', growth:25}; });
        if(interest.includes('helping')||interest.includes('teaching')) ['Teacher','HR Professional','Counselor'].forEach(c=>{ if(careerScores[c]) careerScores[c].score+=10; else careerScores[c]={score:10, salary:'4-10 LPA', demand:'Moderate', growth:12}; });
        if(interest.includes('creating')||interest.includes('designing')) ['UI/UX Designer','Product Designer','Creative Director'].forEach(c=>{ if(careerScores[c]) careerScores[c].score+=10; else careerScores[c]={score:10, salary:'5-15 LPA', demand:'High', growth:28}; });
    });
    let careers = Object.entries(careerScores).map(([name,data])=>({name, score:Math.min(98, data.score+50), salary:data.salary, demand:data.demand, growth:data.growth}));
    if(careers.length===0) careers = [{name:'Business Analyst',score:78,salary:'6-12 LPA',demand:'High',growth:20},{name:'Project Manager',score:75,salary:'8-18 LPA',demand:'High',growth:18},{name:'Software Developer',score:72,salary:'6-15 LPA',demand:'Very High',growth:25}];
    careers.sort((a,b)=>b.score-a.score);
    return careers.slice(0,3);
}

// ---------- DETAILED ANALYSIS HTML ----------
function getRequiredSkills(c) { const m={'Data Scientist':['Python','SQL','Stats','ML','Viz'],'Software Engineer':['JS','Git','DB','Design'],'UI/UX Designer':['Figma','Research','Prototyping'],'Business Analyst':['SQL','Excel','Process'],'Project Manager':['Agile','Risk','Budget']}; return m[c]||['Communication','Problem Solving']; }
function getRoleOverview(c) { const o={'Data Scientist':'Analyzes data using ML.','Software Engineer':'Builds software.','UI/UX Designer':'Creates interfaces.','Business Analyst':'Improves processes.','Project Manager':'Leads projects.'}; return o[c]||'High-demand role.'; }
function getTopCompanies(c) { const comp={'Data Scientist':'Google, Amazon','Software Engineer':'Microsoft, Google','UI/UX Designer':'Adobe, Google'}; return comp[c]||'Top MNCs'; }
function getCareerProgression() { return `<div>Entry:₹5-8L</div><div>Mid:₹10-18L</div><div>Senior:₹20-30L</div><div>Lead:₹35-60L+</div>`; }
function getLearningResources(s) { const r={'Python':'freeCodeCamp','SQL':'SQLZoo'}; return r[s]||'Coursera, YouTube'; }

function generateDetailedAnalysis(userData, predictions) {
    const top = predictions[0];
    const required = getRequiredSkills(top.name);
    const userSkills = [...userData.skills, ...userData.customSkills];
    const missing = required.filter(s => !userSkills.some(us => us.toLowerCase().includes(s.toLowerCase())));
    const matched = required.filter(s => userSkills.some(us => us.toLowerCase().includes(s.toLowerCase())));
    const psychology = analyzePsychology([...userData.hobbies, ...userData.customHobbies]);
    const skillGap = `<div><h4>✅ Skills (${matched.length}/${required.length})</h4><div class="skill-tags">${matched.map(s=>`<span class="skill-tag">✓ ${s}</span>`).join('')||'None'}</div><h4>⚠️ Missing</h4><div class="skill-tags">${missing.map(s=>`<span class="skill-tag">⚠️ ${s}</span>`).join('')}</div><h4>📚 Resources</h4>${missing.map(s=>`<div><strong>${s}</strong>: ${getLearningResources(s)}</div>`).join('')||'<p>Great alignment!</p>'}</div>`;
    const roadmap = Array.from({length:6},(_,i)=>`<div style="display:flex;gap:12px;margin-bottom:8px;"><div>Month ${i+1}</div><div>${i<2?'Learning':i<4?'Projects':'Apply'}</div></div>`).join('');
    const market = `<div>📈 Growth: ${top.growth}% | 💰 ${top.salary} | 🔥 ${top.demand}</div>`;
    return `
        <div class="expandable-card" id="careerDeepDive"><div class="expandable-header" onclick="toggleExpandable('careerDeepDive')"><span>🔍 Career Deep Dive: ${top.name}</span><span>▼</span></div><div class="expandable-content"><div style="background:rgba(102,126,234,0.1);padding:16px;"><h4>🧠 Psychology</h4><p>${psychology}</p></div><h4>Role</h4><p>${getRoleOverview(top.name)}</p><h4>Skills</h4><div class="skill-tags">${required.map(s=>`<span class="skill-tag">${s}</span>`).join('')}</div><h4>Top Companies</h4><p>${getTopCompanies(top.name)}</p><h4>Progression</h4>${getCareerProgression()}</div></div>
        <div class="expandable-card" id="skillGap"><div class="expandable-header" onclick="toggleExpandable('skillGap')"><span>📊 Skill Gap</span><span>▼</span></div><div class="expandable-content">${skillGap}</div></div>
        <div class="expandable-card" id="roadmap"><div class="expandable-header" onclick="toggleExpandable('roadmap')"><span>🗓️ 6-Month Roadmap</span><span>▼</span></div><div class="expandable-content">${roadmap}</div></div>
        <div class="expandable-card" id="market"><div class="expandable-header" onclick="toggleExpandable('market')"><span>📈 Market Intel</span><span>▼</span></div><div class="expandable-content">${market}</div></div>
    `;
}
window.toggleExpandable = function(id) { document.getElementById(id)?.classList.toggle('open'); };

function renderCareerCards(pred) {
    document.getElementById('careerMatches').innerHTML = pred.map((c,i)=>`<div class="career-card"><div class="career-rank">${i===0?'🏆':i===1?'🥈':'🥉'}</div><div class="career-name">${c.name}</div><div class="career-score">${c.score}% Match</div><div>💰 ${c.salary}</div><div>📈 ${c.growth}%</div><div class="skill-tags">${getRequiredSkills(c.name).slice(0,3).map(s=>`<span class="skill-tag">${s}</span>`).join('')}</div></div>`).join('');
}

function displayResults(userData, predictions) {
    renderCareerCards(predictions);
    document.getElementById('detailedAnalysis').innerHTML = generateDetailedAnalysis(userData, predictions);
    document.getElementById('formSection').style.display = 'none';
    document.getElementById('resultsSection').style.display = 'block';
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// ---------- FIREBASE: SAVE/LOAD USER DATA ----------
async function saveUserData(userData, predictions) {
    if(!currentUser) return;
    const report = { userData, predictions, timestamp: firebase.firestore.FieldValue.serverTimestamp() };
    await userDocRef.collection('reports').add(report);
    // Update latest report
    await userDocRef.update({ latestReport: report, lastUpdated: new Date().toISOString() });
    showToast('Report saved to cloud');
}

async function loadDashboard() {
    if(!currentUser) return;
    const doc = await userDocRef.get();
    if(doc.exists) {
        const data = doc.data();
        // Load checklist
        const checklist = data.checklist || { 'Completed assessment': false, 'Set a goal': false, 'Reviewed skill gap': false };
        let checklistHtml = '';
        for(const [item, done] of Object.entries(checklist)) {
            checklistHtml += `<div class="checklist-item"><input type="checkbox" data-item="${item}" ${done ? 'checked' : ''}><span>${item}</span></div>`;
        }
        document.getElementById('checklistContainer').innerHTML = checklistHtml;
        // Add event listeners to checklist
        document.querySelectorAll('#checklistContainer input').forEach(cb => {
            cb.addEventListener('change', async (e) => {
                const item = e.target.dataset.item;
                const newChecklist = { ...checklist, [item]: e.target.checked };
                await userDocRef.update({ checklist: newChecklist });
            });
        });
        // Load goals
        const goals = data.goals || [];
        let goalsHtml = '';
        goals.forEach((goal, idx) => {
            goalsHtml += `<div class="checklist-item"><input type="checkbox" data-goal-idx="${idx}" ${goal.completed ? 'checked' : ''}><span>${goal.text}</span><button class="nav-btn" data-del-goal="${idx}" style="margin-left:auto;">🗑️</button></div>`;
        });
        document.getElementById('goalsContainer').innerHTML = goalsHtml;
        // Load achievements
        const achievements = data.achievements || [];
        document.getElementById('achievementsContainer').innerHTML = achievements.map(a => `<span class="achievement-badge">🏅 ${a}</span>`).join('');
        // Load history
        const reportsSnap = await userDocRef.collection('reports').orderBy('timestamp', 'desc').limit(10).get();
        let historyHtml = '';
        reportsSnap.forEach(docSnap => {
            const r = docSnap.data();
            historyHtml += `<div class="glass" style="padding:16px; margin-bottom:12px;"><strong>${new Date(r.timestamp?.toDate()).toLocaleString()}</strong><br>Top match: ${r.predictions[0]?.name}<br><button class="nav-btn view-history" data-id="${docSnap.id}">View</button></div>`;
        });
        document.getElementById('historyList').innerHTML = historyHtml || '<p>No past reports yet.</p>';
    } else {
        // Initialize new user
        await userDocRef.set({ checklist: { 'Completed assessment': false, 'Set a goal': false, 'Reviewed skill gap': false }, goals: [], achievements: [], createdAt: new Date().toISOString() });
        loadDashboard();
    }
}

// ---------- AUTHENTICATION ----------
function showAuthModal() { document.getElementById('authModal').style.display = 'flex'; }
function hideAuthModal() { document.getElementById('authModal').style.display = 'none'; }

let isLoginMode = true;
document.getElementById('toggleAuthMode').onclick = () => {
    isLoginMode = !isLoginMode;
    document.getElementById('authTitle').innerText = isLoginMode ? 'Login' : 'Sign Up';
    document.getElementById('toggleAuthMode').innerText = isLoginMode ? "Don't have an account? Sign up" : "Already have an account? Login";
};
document.getElementById('authSubmitBtn').onclick = async () => {
    const email = document.getElementById('authEmail').value;
    const pwd = document.getElementById('authPassword').value;
    showLoading('Authenticating...');
    try {
        if(isLoginMode) {
            await auth.signInWithEmailAndPassword(email, pwd);
        } else {
            await auth.createUserWithEmailAndPassword(email, pwd);
        }
        hideAuthModal();
        showToast('Logged in successfully');
    } catch(err) { alert(err.message); } finally { hideLoading(); }
};
document.getElementById('authBtn').onclick = () => showAuthModal();

auth.onAuthStateChanged(async (user) => {
    if(user) {
        currentUser = user;
        document.getElementById('userEmailSpan').innerText = user.email;
        document.getElementById('authBtn').innerText = 'Logout';
        document.getElementById('appContainer').style.display = 'block';
        userDocRef = db.collection('users').doc(user.uid);
        await loadDashboard();
    } else {
        currentUser = null;
        document.getElementById('userEmailSpan').innerText = '';
        document.getElementById('authBtn').innerText = 'Login';
        document.getElementById('appContainer').style.display = 'none';
        document.getElementById('formSection').style.display = 'block';
        document.getElementById('resultsSection').style.display = 'none';
    }
});
document.getElementById('authBtn').addEventListener('click', () => {
    if(currentUser) {
        auth.signOut();
        showToast('Logged out');
    } else {
        showAuthModal();
    }
});

// ---------- FORM SUBMIT (with auto-save) ----------
document.getElementById('careerForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    if(!currentUser) { showToast('Please login first'); showAuthModal(); return; }
    showLoading('Analyzing...');
    await new Promise(r => setTimeout(r, 10));
    const userData = collectUserData();
    if(userData.skills.length===0 && userData.customSkills.length===0) { alert('Select at least one skill'); hideLoading(); return; }
    const predictions = predictCareers(userData);
    currentUserData = userData;
    currentReportData = { userData, predictions, timestamp: new Date().toISOString() };
    displayResults(userData, predictions);
    await saveUserData(userData, predictions);
    // Update checklist
    const doc = await userDocRef.get();
    const checklist = doc.data()?.checklist || {};
    checklist['Completed assessment'] = true;
    await userDocRef.update({ checklist });
    hideLoading();
    showToast('Analysis saved!');
});

// ---------- BUTTONS ----------
document.getElementById('exportPDF').onclick = () => { const el = document.getElementById('resultsSection'); html2pdf().set({margin:0.5, filename:`EduPath_${Date.now()}.pdf`, html2canvas:{scale:2, backgroundColor:'#0a0a1a'}}).from(el).save(); showToast('PDF downloaded'); };
document.getElementById('exportJSON').onclick = () => { if(currentReportData) { const blob = new Blob([JSON.stringify(currentReportData,null,2)],{type:'application/json'}); const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `career_${Date.now()}.json`; a.click(); showToast('JSON exported'); } };
document.getElementById('copyShareLink').onclick = () => { if(currentReportData) { const id = 'share_'+Date.now(); localStorage.setItem(id, JSON.stringify(currentReportData)); const url = new URL(window.location.href); url.searchParams.set('share', id); navigator.clipboard.writeText(url.toString()); showToast('Share link copied'); } };
document.getElementById('newAnalysis').onclick = () => { document.getElementById('formSection').style.display = 'block'; document.getElementById('resultsSection').style.display = 'none'; document.getElementById('careerForm').reset(); document.querySelectorAll('.option-checkbox input').forEach(cb=>cb.checked=false); ['customSkill','customInterest','customHobby','customPref','customGoal'].forEach(id=>document.getElementById(id).value=''); };
document.getElementById('shareResultsBtn').onclick = () => { if(currentReportData) { const id = 'share_'+Date.now(); localStorage.setItem(id, JSON.stringify(currentReportData)); const url = new URL(window.location.href); url.searchParams.set('share', id); navigator.clipboard.writeText(url.toString()); showToast('Share link copied'); } else showToast('Generate a report first'); };

// Tab switching
document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.onclick = () => {
        document.querySelectorAll('.tab-btn').forEach(b=>b.classList.remove('active'));
        btn.classList.add('active');
        document.querySelectorAll('.tab-content').forEach(tab=>tab.classList.remove('active'));
        document.getElementById(`tab-${btn.dataset.tab}`).classList.add('active');
    };
});

// Add goal
document.getElementById('addGoalBtn').onclick = async () => {
    const goalText = prompt('Enter your career goal:');
    if(goalText && currentUser) {
        const doc = await userDocRef.get();
        const goals = doc.data()?.goals || [];
        goals.push({ text: goalText, completed: false });
        await userDocRef.update({ goals });
        loadDashboard();
    }
};

// Chatbot
function initChatbot() {
    const toggle = document.getElementById('chatbotToggle'), win = document.getElementById('chatbotWindow'), send = document.getElementById('chatSend'), input = document.getElementById('chatInput'), msgs = document.getElementById('chatMessages');
    toggle.onclick = () => win.classList.toggle('open');
    const addMsg = (t,isUser) => { const d = document.createElement('div'); d.className = `message ${isUser?'user':'bot'}`; d.innerText = t; msgs.appendChild(d); msgs.scrollTop = msgs.scrollHeight; };
    const getResp = q => { const lq = q.toLowerCase(); if(lq.includes('salary')) return "Entry: ₹5-8 LPA, Mid: ₹10-18 LPA, Senior: ₹20-30 LPA."; if(lq.includes('skill')) return "Top skills: Python, SQL, Data Analysis."; if(lq.includes('roadmap')) return "0-3mo learn, 3-6mo projects, 6-12mo apply."; return "Ask about salary, skills, or roadmap."; };
    send.onclick = async () => { const q = input.value.trim(); if(!q) return; addMsg(q,true); input.value=''; await new Promise(r=>setTimeout(r,50)); addMsg(getResp(q),false); };
    input.onkeypress = e => { if(e.key==='Enter') send.onclick(); };
}

// Check for shared link
function checkSharedLink() {
    const shareId = new URLSearchParams(location.search).get('share');
    if(shareId) {
        const data = localStorage.getItem(shareId);
        if(data) {
            const d = JSON.parse(data);
            displayResults(d.userData, d.predictions);
            showToast('Loaded shared report');
        }
    }
}

// Initialize
populateOptions();
initChatbot();
checkSharedLink();
showToast('Welcome! Login to start.');