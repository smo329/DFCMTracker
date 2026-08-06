document.getElementById('clinicEffectiveDate').valueAsDate = new Date();

async function fetchClinicChanges() {
    const { data } = await _supabase.from('clinic_changes').select('*').eq('person_name', activePerson).order('effective_date', { ascending: false });
    window.allClinicChanges = data || [];
    renderClinicTable();
}

function renderClinicTable() {
    const body = document.getElementById('clinicTableBody');
    body.innerHTML = '';
    if (window.allClinicChanges.length === 0) {
        document.getElementById('clinicEmptyState').classList.remove('hidden');
    } else {
        document.getElementById('clinicEmptyState').classList.add('hidden');
        window.allClinicChanges.forEach(c => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td class="py-3 text-center no-print">
                    <input type="checkbox" class="clinic-select-checkbox rounded text-sky-600 focus:ring-sky-500 h-4 w-4" value="${c.id}">
                </td>
                <td class="py-3 pr-3">
                    <span class="font-medium text-slate-900 block">${c.clinic_name}</span>
                    <span class="text-xs text-sky-700 font-semibold block">${c.change_type}</span>
                </td>
                <td class="py-3 text-xs">${c.effective_date || ''} (FY: ${c.fiscal_year})</td>
                <td class="py-3"><span class="bg-sky-50 text-sky-700 text-xs px-2 py-1 rounded font-medium">${c.status}</span></td>
                <td class="py-3 text-right space-x-1 no-print">
                    <button onclick="printSingleClinic(${c.id})" class="text-slate-700 text-xs bg-slate-100 px-2 py-1 rounded hover:bg-slate-200">Print Slip</button>
                    <button onclick="startEditClinic(${c.id})" class="text-indigo-600 text-xs bg-indigo-50 px-2 py-1 rounded">Edit</button>
                    <button onclick="deleteClinic(${c.id})" class="text-rose-500 text-xs bg-rose-50 px-2 py-1 rounded">Delete</button>
                </td>
            `;
            body.appendChild(row);
        });
    }
}

document.getElementById('clinicForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const editId = document.getElementById('clinicEditingId').value;
    const data = {
        person_name: activePerson,
        fiscal_year: parseInt(document.getElementById('clinicFiscalYear').value, 10) || 2027,
        clinic_name: document.getElementById('clinicNameInput').value,
        change_type: document.getElementById('clinicChangeType').value,
        effective_date: document.getElementById('clinicEffectiveDate').value,
        status: document.getElementById('clinicStatus').value,
        notes: document.getElementById('clinicNotes').value
    };
    let error = editId
        ? (await _supabase.from('clinic_changes').update(data).eq('id', editId)).error
        : (await _supabase.from('clinic_changes').insert([data])).error;
    if (!error) {
        resetClinicForm();
        fetchClinicChanges();
    } else {
        alert('Error saving clinic request.');
    }
});

window.startEditClinic = function (id) {
    const item = window.allClinicChanges.find(c => c.id === id);
    if (!item) return;
    document.getElementById('clinicEditingId').value = item.id;
    document.getElementById('clinicFiscalYear').value = item.fiscal_year || 2027;
    document.getElementById('clinicNameInput').value = item.clinic_name || '';
    document.getElementById('clinicChangeType').value = item.change_type || 'Schedule / Session Adjustment';
    document.getElementById('clinicEffectiveDate').value = item.effective_date || '';
    document.getElementById('clinicStatus').value = item.status || 'Pending';
    document.getElementById('clinicNotes').value = item.notes || '';
    document.getElementById('clinicFormTitle').textContent = "Edit Clinic Change";
    document.getElementById('clinicSubmitBtn').textContent = "Update Request";
    document.getElementById('cancelClinicEdit').classList.remove('hidden');
};

window.resetClinicForm = function () {
    document.getElementById('clinicForm').reset();
    document.getElementById('clinicEditingId').value = '';
    document.getElementById('clinicEffectiveDate').valueAsDate = new Date();
    document.getElementById('clinicFormTitle').textContent = "Log Clinic Change";
    document.getElementById('clinicSubmitBtn').textContent = "Save Clinic Request";
    document.getElementById('cancelClinicEdit').classList.add('hidden');
};

async function deleteClinic(id) {
    if (confirm('Delete this request?')) {
        const { error } = await _supabase.from('clinic_changes').delete().eq('id', id);
        if (!error) fetchClinicChanges();
    }
}