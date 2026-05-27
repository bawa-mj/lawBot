/**
 * LawBuddy - Pure Frontend Logic Script (Highly Resilient)
 */

function switchSubTab(sectionId) {
    document.querySelectorAll('.sub-tab-block').forEach(el => el.classList.add('hidden'));
    document.getElementById(sectionId).classList.remove('hidden');
    
    const btnRights = document.getElementById('btn-rights');
    const btnDraft = document.getElementById('btn-draft');
    
    if (sectionId === 'rights-section') {
        btnRights.className = "py-2.5 px-5 font-medium text-indigo-600 border-b-2 border-indigo-600 rounded-t-lg transition-all";
        btnDraft.className = "py-2.5 px-5 font-medium text-slate-500 hover:text-slate-800 hover:bg-slate-100/50 rounded-t-lg transition-all";
    } else {
        btnDraft.className = "py-2.5 px-5 font-medium text-indigo-600 border-b-2 border-indigo-600 rounded-t-lg transition-all";
        btnRights.className = "py-2.5 px-5 font-medium text-slate-500 hover:text-slate-800 hover:bg-slate-100/50 rounded-t-lg transition-all";
    }
}

// 1. Analyze Rights Core Implementation (No More Silent Failures)
async function analyzeRights() {
    const textInput = document.getElementById('rights-input').value.trim();
    const outputDiv = document.getElementById('rights-output');
    if (!textInput) return alert("Please specify your problem scenario!");
    
    outputDiv.innerHTML = "<p class='text-sm text-indigo-600 animate-pulse font-medium'>Processing legal matrix briefing...</p>";
    outputDiv.classList.remove('hidden');

    try {
        const response = await fetch('/api/rights', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ text: textInput })
        });
        
        const data = await response.json();

        if (!response.ok) {
            // Explicit error presentation straight from backend payloads
            throw new Error(data.detail || "Server pipeline breakdown caught.");
        }
        
        outputDiv.innerHTML = `
            <div class="text-xs font-semibold text-indigo-600 tracking-wider mb-2 border-b border-slate-100 pb-2 uppercase">LawBuddy Summary Brief</div>
            <div style="white-space: pre-wrap;" class="font-sans text-sm text-slate-700 leading-relaxed">${data.response}</div>
        `;
    } catch (err) {
        outputDiv.innerHTML = `
            <div class="p-4 bg-rose-50 border border-rose-200 rounded-xl text-sm text-rose-600 font-medium">
                🚨 System Sync Exception: ${err.message}<br>
                <span class="text-xs text-rose-400 font-normal">Check your python command prompt terminal to trace key quotas or environment parameters.</span>
            </div>
        `;
        console.error("Tracing Execution Snapshots:", err);
    }
}

// 2. Draft Letter Notice Implementation
async function generateDraft() {
    const issueText = document.getElementById('draft-issue').value.trim();
    const detailsText = document.getElementById('draft-details').value.trim();
    const outputDiv = document.getElementById('draft-output');
    
    if (!issueText) return alert("Legal baseline dispute context is required!");

    outputDiv.innerText = "Drafting document structure copy...";
    outputDiv.className = "bg-white p-6 rounded-2xl border border-slate-200 shadow-sm text-sm text-indigo-600 animate-pulse font-medium";

    try {
        const response = await fetch('/api/draft', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ issue: issueText, party_details: detailsText })
        });
        const data = await response.json();
        
        if (!response.ok) throw new Error(data.detail || "Draft server exception.");
        
        outputDiv.className = "bg-slate-900 p-6 rounded-2xl border border-slate-800 whitespace-pre-wrap font-mono text-sm leading-relaxed text-emerald-400 shadow-inner";
        outputDiv.innerText = data.draft;
    } catch (err) {
        outputDiv.className = "bg-white p-6 rounded-2xl border border-rose-200 text-sm text-rose-600 font-medium";
        outputDiv.innerText = `Drafting failed: ${err.message}`;
        console.error(err);
    }
}

// 3. Consultation Engine Integration
let generatedQuestions = [];
let primaryMatter = "";

async function startConsultation() {
    primaryMatter = document.getElementById('consult-matter').value.trim();
    if (!primaryMatter) return alert("Please specify the basic core incident details!");

    const qStep = document.getElementById('consult-questions-step');
    const qContainer = document.getElementById('dynamic-questions-container');
    
    qContainer.innerHTML = "<p class='text-sm text-indigo-600 animate-pulse font-medium'>Generating custom screening parameters...</p>";
    qStep.classList.remove('hidden');

    try {
        const response = await fetch('/api/consult', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ matter: primaryMatter })
        });
        const data = await response.json();
        
        const questionLines = data.content.split('\n').filter(line => line.trim().match(/^\d\./));
        generatedQuestions = questionLines;
        qContainer.innerHTML = "";
        
        questionLines.forEach((question, index) => {
            const wrapper = document.createElement('div');
            wrapper.className = "space-y-1.5";
            wrapper.innerHTML = `
                <label class="block text-sm font-medium text-slate-700">${question}</label>
                <input type="text" data-idx="${index}" class="consult-answer-input w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all">
            `;
            qContainer.appendChild(wrapper);
        });
    } catch (err) {
        qContainer.innerText = "Error assembling interactive session grids.";
        console.error(err);
    }
}

async function submitConsultationAnswers() {
    const inputElements = document.querySelectorAll('.consult-answer-input');
    let answersPayload = [];
    
    inputElements.forEach(input => {
        const index = input.getAttribute('data-idx');
        answersPayload.push({
            question: generatedQuestions[index],
            answer: input.value.trim() || "Skipped by client"
        });
    });

    const finalOutput = document.getElementById('consult-output');
    finalOutput.innerHTML = "<p class='text-sm text-indigo-600 animate-pulse font-medium'>Compiling dynamic legal risk verdicts...</p>";
    finalOutput.classList.remove('hidden');

    try {
        const response = await fetch('/api/consult', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ matter: primaryMatter, answers: answersPayload })
        });
        const data = await response.json();
        
        if (!response.ok) throw new Error(data.detail || "Consultation report compile exception.");
        
        finalOutput.innerHTML = `
            <div class="text-xs font-semibold text-indigo-600 tracking-wider mb-2 border-b border-slate-100 pb-2 uppercase">AI Probability Brief Verdict</div>
            <div style="white-space: pre-wrap;" class="font-sans text-sm text-slate-700 leading-relaxed">${data.content}</div>
        `;
    } catch (err) {
        finalOutput.innerHTML = `<p class='text-sm text-rose-500 font-medium'>🚨 Evaluation Drop: ${err.message}</p>`;
        console.error(err);
    }
}