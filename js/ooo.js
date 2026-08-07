async function fetchOOO() {
    if (!window._supabase || !activePerson) return;
    const { data } = await _supabase
        .from('out_of_office')
        .select('*')
        .eq('person_name', activePerson)
        .order('leave_date', { ascending: false });
    window.allOOO = data || [];
    renderOOOTable();
}

function renderOOOTable() {
    const body = document.getElementById('oooTableBody');
    const emptyState = document.getElementById('oooEmptyState');
    
    if (!body) return;

    body.innerHTML = '';
    
    if (!window.allOOO || window.allOOO.length === 0) {
        if (emptyState) emptyState.classList.remove('hidden');
    } else {
        if (emptyState) emptyState.classList.add('hidden');
        
        window.allOOO.forEach(o => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td class="py-3 pr-3">
                    <span class="font-medium text-slate-900 block">${o.absence_type || ''}</span>
                    <span class="text-xs text-slate-400 block">${o.leave_date || ''} to ${o.return_date || ''}</span>
                </td>
                <td class="py-3 text-xs font-mono">${o.fiscal_year || ''}</td>
                <td class="py-3 font-bold text-teal-700">${o.days_out || 0} days</td>
                <td class="py-3"><span class="bg-teal-50 text-teal-700 text-xs px-2 py-1 rounded">${o.status || ''}</span></td>
                <td class="py-3 text-right space-x-1">
                    <button onclick="startEditOOO(${o.id})" class="text-indigo-600 text-xs bg-indigo-50 px-2 py-1 rounded">Edit</button>
                    <button onclick="deleteOOO(${o.id})" class="text-rose-500 text-xs bg-rose-50 px-2 py-1 rounded">Delete</button>
                </td>
            `;
            body.appendChild(row);
        });
    }
}

function setupOOOForm() {
    const form = document.getElementById('oooForm');
    if (!form || form.dataset.listenerAttached) return;

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        if (!activePerson) {
            alert('No active person selected.');
            return;
        }

        const editId = document.getElementById('oooEditingId')?.value;
        const data = {
            person_name: activePerson,
            fiscal_year: parseInt(document.getElementById('oooFiscalYear')?.value, 10) || 2027,
            absence_type: document.getElementById('oooAbsenceType')?.value,
            leave_date: document.getElementById('oooLeaveDate')?.value,
            return_date: document.getElementById('oooReturnDate')?.value,
            days_out: parseFloat(document.getElementById('oooDaysOut')?.value) || 0,
            iris_code: document.getElementById('oooIrisCode')?.value,
            status: document.getElementById('oooStatus')?.value,
            notes: document.getElementById('oooNotes')?.value
        };

        let error;
        if (editId) {
            ({ error } = await _supabase.from('out_of_office').update(data).eq('id', editId));
        } else {
            ({ error } = await _supabase.from('out_of_office').insert([data]));
        }

        if (!error) {
            resetOOOForm();
            fetchOOO();
        } else {
            console.error(error);
            alert('Error saving absence.');
        }
    });

    form.dataset.listenerAttached = 'true';
}

window.setupOOOForm = setupOOOForm;

window.startEditOOO = function (id) {
    const item = (window.allOOO || []).find(o => o.id === id);
    if (!item) return;

    document.getElementById('oooEditingId').value = item.id;
    document.getElementById('oooFiscalYear').value = item.fiscal_year || 2027;
    document.getElementById('oooAbsenceType').value = item.absence_type || 'CME';
    document.getElementById('oooLeaveDate').value = item.leave_date || '';
    document.getElementById('oooReturnDate').value = item.return_date || '';
    document.getElementById('oooDaysOut').value = item.days_out || 1.0;
    document.getElementById('oooIrisCode').value = item.iris_code || '';
    document.getElementById('oooStatus').value = item.status || 'Pending';
    document.getElementById('oooNotes').value = item.notes || '';
    document.getElementById('oooFormTitle').textContent = "Edit Absence";
    document.getElementById('oooSubmitBtn').textContent = "Update Absence";
    document.getElementById('cancelOOOEdit').classList.remove('hidden');
};

window.resetOOOForm = function () {
    const form = document.getElementById('oooForm');
    if (form) form.reset();
    const editingId = document.getElementById('oooEditingId');
    if (editingId) editingId.value = '';
    const titleEl = document.getElementById('oooFormTitle');
    if (titleEl) titleEl.textContent = "Log Absence";
    const btnEl = document.getElementById('oooSubmitBtn');
    if (btnEl) btnEl.textContent = "Save Absence";
    const cancelEl = document.getElementById('cancelOOOEdit');
    if (cancelEl) cancelEl.classList.add('hidden');
};

window.printOOOReport = function () {
    const content = document.getElementById('oooReportContent');
    const printSlip = document.getElementById('printSlipContent');
    if (!content || !printSlip) return;

    printSlip.innerHTML = `<div class="p-4">${content.innerHTML}</div>`;
    printSlip.classList.remove('hidden');
    printSlip.classList.add('print-only');

    setTimeout(() => {
        window.print();
        printSlip.classList.add('hidden');
        printSlip.classList.remove('print-only');
        printSlip.innerHTML = '';
    }, 50);
};

async function deleteOOO(id) {
    if (!confirm('Delete this record?')) return;
    const { error } = await _supabase.from('out_of_office').delete().eq('id', id);
    if (!error) fetchOOO();
}

document.addEventListener('DOMContentLoaded', setupOOOForm);