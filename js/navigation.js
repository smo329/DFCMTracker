let activePerson = null;
let activeMemberRecord = null;
let lastSelectedPerson = localStorage.getItem('dfcm_last_person') || '';

// Helper so we always get fresh elements
function getEl(id) {
    return document.getElementById(id);
}

function hideAllWorkspaces() {
    // Added 'accountWorkspace' here so it clears properly when navigating
    ['expenseWorkspace', 'detailsWorkspace', 'oooWorkspace', 'clinicWorkspace', 'accountWorkspace'].forEach(id => {
        const el = getEl(id);
        if (el) el.classList.add('hidden');
    });
}

function updateNavButtons(activeMode) {
    const buttons = {
        expenses: getEl('nav-expenses'),
        details:  getEl('nav-details'),
        ooo:      getEl('nav-ooo'),
        clinic:   getEl('nav-clinic')
    };
    const colors = {
        expenses: 'bg-indigo-600 text-white',
        details:  'bg-slate-800 text-white',
        ooo:      'bg-teal-700 text-white',
        clinic:   'bg-sky-700 text-white'
    };
    Object.keys(buttons).forEach(key => {
        if (buttons[key]) {
            buttons[key].className = 'px-3 py-2 rounded-lg text-xs font-semibold transition-colors ' +
                (key === activeMode ? colors[key] : 'bg-slate-100 text-slate-600 hover:bg-slate-200');
        }
    });
}

window.enterPersonWorkspace = function (mode) {
    const homePersonSelect = getEl('homePersonSelect');
    const selected = homePersonSelect ? homePersonSelect.value.trim() : '';
    
    if (!selected) {
        alert('Please type or select a person from the list first.');
        return;
    }

    const matchedMember = (window.teamMembersList || []).find(m => m.name.toLowerCase() === selected.toLowerCase());
    if (!matchedMember) {
        alert('That person was not found in the personnel database. Please check the spelling or add them first.');
        return;
    }

    activePerson = matchedMember.name;
    activeMemberRecord = matchedMember;
    lastSelectedPerson = activePerson;
    localStorage.setItem('dfcm_last_person', activePerson);

    const selectionScreen = getEl('selectionScreen');
    const workspaceHeader = getEl('workspaceHeader');
    
    if (selectionScreen) selectionScreen.classList.add('hidden');
    if (workspaceHeader) workspaceHeader.classList.remove('hidden');
    
    const title = getEl('workspacePersonTitle');
    if (title) title.textContent = activePerson;

    switchWorkspace(mode);
};

window.switchWorkspace = function (mode) {
    if (!activePerson) return;
    hideAllWorkspaces();
    updateNavButtons(mode);

    if (mode === 'expenses') {
        const el = getEl('expenseWorkspace');
        if (el) el.classList.remove('hidden');
        if (typeof fetchPurchases === 'function') fetchPurchases();
    } else if (mode === 'details') {
        if (typeof setupDetailsForm === 'function') setupDetailsForm();
        if (typeof loadPersonalDetails === 'function') loadPersonalDetails();
        const el = getEl('detailsWorkspace');
        if (el) el.classList.remove('hidden');
    } else if (mode === 'ooo') {
        const el = getEl('oooWorkspace');
        if (el) el.classList.remove('hidden');
        if (typeof setupOOOForm === 'function') setupOOOForm();
        if (typeof fetchOOO === 'function') fetchOOO();
    } else if (mode === 'clinic') {
        const el = getEl('clinicWorkspace');
        if (el) el.classList.remove('hidden');
        if (typeof setupClinicForm === 'function') setupClinicForm();
        if (typeof fetchClinicChanges === 'function') fetchClinicChanges();
    }
};

window.goBackHome = function () {
    const homePersonSelect = getEl('homePersonSelect');
    if (homePersonSelect) {
        homePersonSelect.value = activePerson || lastSelectedPerson || '';
    }
    activePerson = null;
    activeMemberRecord = null;
    hideAllWorkspaces(); // Safely hides the account settings screen and all person workspaces
    
    const workspaceHeader = getEl('workspaceHeader');
    const selectionScreen = getEl('selectionScreen');
    
    if (workspaceHeader) workspaceHeader.classList.add('hidden');
    if (selectionScreen) selectionScreen.classList.remove('hidden');
    
    if (typeof initData === 'function') initData();
};

window.startEditMember = async function (id, currentName) {
    const name = prompt('Edit person name:', currentName);
    if (name === null) return;
    const trimmed = name.trim();
    if (!trimmed) return alert('Name cannot be empty.');
    const { error } = await _supabase.from('personnel') // use your real table name
        .update({ name: trimmed }) // use your real column name
        .eq('id', id);
    if (error) return alert('Error: ' + error.message);
    if (typeof loadPersonnel === 'function') await loadPersonnel(); // your existing refresh
};

window.startEditCostCenter = async function (id) {
    const item = (window.allCostCenters || []).find(c => c.id === id);
    if (!item) return;
    const number = prompt('Edit cost center number:', item.number || item.cc_number || '');
    if (number === null) return;
    const name = prompt('Edit description (optional):', item.name || item.description || '');
    if (name === null) return;
    const trimmed = number.trim();
    if (!trimmed) return alert('Number cannot be empty.');

    // adjust column names to match your table
    const { error } = await _supabase.from('cost_centers')
        .update({ number: trimmed, name: name.trim() })
        .eq('id', id);
    if (error) return alert('Error: ' + error.message);
    if (typeof loadCostCenters === 'function') await loadCostCenters();
};

async function initData() {
    if (typeof fetchTeamMembers === 'function') await fetchTeamMembers();
    if (typeof fetchCostCenters === 'function') await fetchCostCenters();
    if (typeof fetchAllPurchasesGlobal === 'function') await fetchAllPurchasesGlobal();
	if (typeof loadVendors === 'function') loadVendors();
	if (typeof loadSios === 'function') loadSios();
	if (typeof setPersonEntering === 'function') setPersonEntering();
    
    const homePersonSelect = getEl('homePersonSelect');
    if (homePersonSelect && lastSelectedPerson) {
        homePersonSelect.value = lastSelectedPerson;
    }
}