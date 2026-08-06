async function fetchClinicChanges() {
    if (!_supabase) {
        console.warn('Supabase client not ready');
        return;
    }
    if (!activePerson) {
        console.warn('No active person selected – skipping clinic fetch');
        window.allClinicChanges = [];
        renderClinicTable();
        return;
    }

    try {
        const { data, error } = await _supabase
            .from('clinic_changes')
            .select('*')
            .eq('person_name', activePerson)
            .order('effective_date', { ascending: false });

        if (error) {
            console.error('Clinic fetch error:', error);
            alert('Error loading clinic changes: ' + error.message);
            window.allClinicChanges = [];
        } else {
            window.allClinicChanges = data || [];
        }
        renderClinicTable();
    } catch (err) {
        console.error('Unexpected error fetching clinic changes:', err);
        window.allClinicChanges = [];
        renderClinicTable();
    }
}
function renderClinicTable() {
    const body = document.getElementById('clinicTableBody');
    const emptyState = document.getElementById('clinicEmptyState');
    
    if (!body) return;

    body.innerHTML = '';
    
    if (!window.allClinicChanges || window.allClinicChanges.length === 0) {
        if (emptyState) emptyState.classList.remove('hidden');
    } else {
        if (emptyState) emptyState.classList.add('hidden');
        
        window.allClinicChanges.forEach(c => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td class="py-3 pr-3">
                    <span class="font-medium text-slate-900 block">${c.change_type || 'Schedule Adjustment'}</span>
                    <span class="text-xs text-slate-400 block">Date: ${c.change_date || ''}</span>
                </td>
                <td class="py-3 text-xs">${c.clinic_location || ''}</td>
                <td class="py-3"><span class="bg-sky-50 text-sky-700 text-xs px-2 py-1 rounded">${c.status || 'Active'}</span></td>
                <td class="py-3 text-right space-x-1">
                    <button onclick="startEditClinic(${c.id})" class="text-indigo-600 text-xs bg-indigo-50 px-2 py-1 rounded">Edit</button>
                    <button onclick="deleteClinic(${c.id})" class="text-rose-500 text-xs bg-rose-50 px-2 py-1 rounded">Delete</button>
                </td>
            `;
            body.appendChild(row);
        });
    }
}

function setupClinicForm() {
    const form = document.getElementById('clinicForm');
    if (!form || form.dataset.listenerAttached) return;

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        if (!activePerson) {
            alert('No active person selected.');
            return;
        }

        const editId = document.getElementById('clinicEditingId')?.value;
        const data = {
            person_name: activePerson,
            change_type: document.getElementById('clinicChangeType')?.value,
            change_date: document.getElementById('clinicChangeDate')?.value,
            clinic_location: document.getElementById('clinicLocation')?.value,
            status: document.getElementById('clinicStatus')?.value,
            notes: document.getElementById('clinicNotes')?.value
        };

        let error;
        if (editId) {
            ({ error } = await _supabase.from('clinic_changes').update(data).eq('id', editId));
        } else {
            ({ error } = await _supabase.from('clinic_changes').insert([data]));
        }

        if (!error) {
            resetClinicForm();
            fetchClinicChanges();
        } else {
            console.error(error);
            alert('Error saving clinic change.');
        }
    });

    form.dataset.listenerAttached = 'true';
}

window.setupClinicForm = setupClinicForm;

window.startEditClinic = function (id) {
    const item = (window.allClinicChanges || []).find(c => c.id === id);
    if (!item) return;

    document.getElementById('clinicEditingId').value = item.id;
    document.getElementById('clinicChangeType').value = item.change_type || 'Cancellation';
    document.getElementById('clinicChangeDate').value = item.change_date || '';
    document.getElementById('clinicLocation').value = item.clinic_location || '';
    document.getElementById('clinicStatus').value = item.status || 'Pending';
    document.getElementById('clinicNotes').value = item.notes || '';
    document.getElementById('clinicFormTitle').textContent = "Edit Clinic Change";
    document.getElementById('clinicSubmitBtn').textContent = "Update Change";
    document.getElementById('cancelClinicEdit').classList.remove('hidden');
};

window.resetClinicForm = function () {
    const form = document.getElementById('clinicForm');
    if (form) form.reset();
    const editingId = document.getElementById('clinicEditingId');
    if (editingId) editingId.value = '';
    const titleEl = document.getElementById('clinicFormTitle');
    if (titleEl) titleEl.textContent = "Log Clinic Change";
    const btnEl = document.getElementById('clinicSubmitBtn');
    if (btnEl) btnEl.textContent = "Save Change";
    const cancelEl = document.getElementById('cancelClinicEdit');
    if (cancelEl) cancelEl.classList.add('hidden');
};

async function deleteClinic(id) {
    if (!confirm('Delete this record?')) return;
    const { error } = await _supabase.from('clinic_changes').delete().eq('id', id);
    if (!error) fetchClinicChanges();
}

document.addEventListener('DOMContentLoaded', setupClinicForm);