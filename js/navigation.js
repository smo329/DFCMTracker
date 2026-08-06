let activePerson = null;
let activeMemberRecord = null;
let lastSelectedPerson = localStorage.getItem('dfcm_last_person') || '';

const selectionScreen = document.getElementById('selectionScreen');
const workspaceHeader = document.getElementById('workspaceHeader');
const expenseWorkspace = document.getElementById('expenseWorkspace');
const detailsWorkspace = document.getElementById('detailsWorkspace');
const oooWorkspace = document.getElementById('oooWorkspace');
const clinicWorkspace = document.getElementById('clinicWorkspace');
const homePersonSelect = document.getElementById('homePersonSelect');

if (lastSelectedPerson) {
    homePersonSelect.value = lastSelectedPerson;
}

function hideAllWorkspaces() {
    expenseWorkspace.classList.add('hidden');
    detailsWorkspace.classList.add('hidden');
    oooWorkspace.classList.add('hidden');
    clinicWorkspace.classList.add('hidden');
}

function updateNavButtons(activeMode) {
    const buttons = {
        expenses: document.getElementById('nav-expenses'),
        details:  document.getElementById('nav-details'),
        ooo:      document.getElementById('nav-ooo'),
        clinic:   document.getElementById('nav-clinic')
    };
    const colors = {
        expenses: 'bg-indigo-600 text-white',
        details:  'bg-slate-800 text-white',
        ooo:      'bg-teal-700 text-white',
        clinic:   'bg-sky-700 text-white'
    };
    Object.keys(buttons).forEach(key => {
        buttons[key].className = 'px-3 py-2 rounded-lg text-xs font-semibold transition-colors ' +
            (key === activeMode ? colors[key] : 'bg-slate-100 text-slate-600 hover:bg-slate-200');
    });
}

window.enterPersonWorkspace = function (mode) {
    const selected = homePersonSelect.value.trim();
    if (!selected) {
        alert('Please type or select a person from the list first.');
        return;
    }

    const matchedMember = window.teamMembersList.find(m => m.name.toLowerCase() === selected.toLowerCase());
    if (!matchedMember) {
        alert('That person was not found in the personnel database. Please check the spelling or add them first.');
        return;
    }

    activePerson = matchedMember.name;
    activeMemberRecord = matchedMember;
    lastSelectedPerson = activePerson;
    localStorage.setItem('dfcm_last_person', activePerson);

    selectionScreen.classList.add('hidden');
    workspaceHeader.classList.remove('hidden');
    document.getElementById('workspacePersonTitle').textContent = activePerson;

    switchWorkspace(mode);
};

window.switchWorkspace = function (mode) {
    if (!activePerson) return;
    hideAllWorkspaces();
    updateNavButtons(mode);

    if (mode === 'expenses') {
        expenseWorkspace.classList.remove('hidden');
        fetchPurchases();
    } else if (mode === 'details') {
        loadPersonalDetails();
        detailsWorkspace.classList.remove('hidden');
    } else if (mode === 'ooo') {
        oooWorkspace.classList.remove('hidden');
        fetchOOO();
    } else if (mode === 'clinic') {
        clinicWorkspace.classList.remove('hidden');
        fetchClinicChanges();
    }
};

window.goBackHome = function () {
    homePersonSelect.value = activePerson || lastSelectedPerson || '';
    activePerson = null;
    activeMemberRecord = null;
    hideAllWorkspaces();
    workspaceHeader.classList.add('hidden');
    selectionScreen.classList.remove('hidden');
    initData();
};

async function initData() {
    await fetchTeamMembers();
    await fetchCostCenters();
    await fetchAllPurchasesGlobal();
    if (lastSelectedPerson) {
        homePersonSelect.value = lastSelectedPerson;
    }
}