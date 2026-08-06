// Safely set date helper when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    const itemDateEl = document.getElementById('itemDate');
    if (itemDateEl) itemDateEl.valueAsDate = new Date();
});

async function fetchPurchases() {
    if (!window._supabase) return;
    const { data } = await _supabase.from('purchases').select('*').order('created_at', { ascending: false });
    window.allPurchases = data || [];
    renderPersonExpenses();
}

function renderPersonExpenses() {
    if (!activePerson) return;
    const body = document.getElementById('personTableBody');
    if (!body) return;
    
    body.innerHTML = '';
    let total = 0;
    const personPurchases = (window.allPurchases || []).filter(p => p.buyer === activePerson);
    const emptyState = document.getElementById('emptyState');
    
    if (personPurchases.length === 0) {
        if (emptyState) emptyState.classList.remove('hidden');
    } else {
        if (emptyState) emptyState.classList.add('hidden');
        personPurchases.forEach(p => {
            total += parseFloat(p.cost || 0);
            const row = document.createElement('tr');
            row.innerHTML = `
                <td class="py-3 pr-3">
                    <span class="font-medium text-slate-900 block">${p.item}</span>
                    <span class="text-xs text-slate-400 block">${p.created_at ? p.created_at.split('T')[0] : ''} • FY: ${p.fiscal_year || '2027'}</span>
                </td>
                <td class="py-3"><span class="bg-slate-100 text-slate-600 text-xs px-2 py-1 rounded">${p.category}</span></td>
                <td class="py-3 font-mono text-xs">${p.cost_center || 'N/A'}</td>
                <td class="py-3 text-xs font-semibold text-indigo-600">${p.pay_type || 'ProCard'}</td>
                <td class="py-3 text-right font-bold">$${parseFloat(p.cost).toFixed(2)}</td>
                <td class="py-3 text-right space-x-1 no-print">
                    <button onclick="startEditExpense(${p.id})" class="text-indigo-600 text-xs bg-indigo-50 px-2 py-1 rounded">Edit</button>
                    <button onclick="deleteExpense(${p.id})" class="text-rose-500 text-xs bg-rose-50 px-2 py-1 rounded">Delete</button>
                </td>
            `;
            body.appendChild(row);
        });
    }
    const grandTotal = document.getElementById('personGrandTotal');
    if (grandTotal) grandTotal.textContent = `$${total.toFixed(2)}`;
}

document.addEventListener('DOMContentLoaded', () => {
    const purchaseForm = document.getElementById('purchaseForm');
    if (purchaseForm && !purchaseForm.dataset.listenerAttached) {
        purchaseForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const editId = document.getElementById('editingId')?.value;
            const ccValue = document.getElementById('costCenterInput')?.value.trim();
            const validCc = (window.costCentersList || []).some(c => String(c.cost_center_number) === String(ccValue));
            if (!validCc) {
                alert('Please select a valid authorized cost center from the dropdown list.');
                return;
            }
            const data = {
                buyer: activePerson,
                item: document.getElementById('itemName')?.value,
                cost: parseFloat(document.getElementById('itemCost')?.value) || 0,
                category: document.getElementById('itemCategory')?.value,
                pay_type: document.getElementById('payType')?.value,
                cost_center: ccValue,
                fiscal_year: parseInt(document.getElementById('fiscalYear')?.value, 10) || 2027,
                pay_status: document.getElementById('payStatus')?.value,
                notes: document.getElementById('itemNotes')?.value,
                created_at: new Date(document.getElementById('itemDate')?.value || Date.now()).toISOString()
            };
            let error = editId
                ? (await _supabase.from('purchases').update(data).eq('id', editId)).error
                : (await _supabase.from('purchases').insert([data])).error;
            if (!error) {
                resetExpenseForm();
                fetchPurchases();
            } else {
                alert('Error saving expense.');
            }
        });
        purchaseForm.dataset.listenerAttached = 'true';
    }
});

window.startEditExpense = function (id) {
    const item = (window.allPurchases || []).find(p => p.id === id);
    if (!item) return;
    document.getElementById('editingId').value = item.id;
    document.getElementById('itemName').value = item.item || '';
    document.getElementById('itemCost').value = item.cost || '';
    document.getElementById('itemCategory').value = item.category || 'General';
    document.getElementById('payType').value = item.pay_type || 'ProCard';
    document.getElementById('costCenterInput').value = item.cost_center || '';
    document.getElementById('fiscalYear').value = item.fiscal_year || 2027;
    document.getElementById('payStatus').value = item.pay_status || '';
    document.getElementById('itemNotes').value = item.notes || '';
    if (item.created_at) document.getElementById('itemDate').value = item.created_at.split('T')[0];
    document.getElementById('formTitle').textContent = "Edit Expense";
    document.getElementById('submitBtn').textContent = "Update Expense";
    document.getElementById('cancelEditBtn').classList.remove('hidden');
};

window.resetExpenseForm = function () {
    const form = document.getElementById('purchaseForm');
    if (form) form.reset();
    const editingId = document.getElementById('editingId');
    if (editingId) editingId.value = '';
    const itemDate = document.getElementById('itemDate');
    if (itemDate) itemDate.valueAsDate = new Date();
    const formTitle = document.getElementById('formTitle');
    if (formTitle) formTitle.textContent = "Post New Expense";
    const submitBtn = document.getElementById('submitBtn');
    if (submitBtn) submitBtn.textContent = "Add Expense";
    const cancelEditBtn = document.getElementById('cancelEditBtn');
    if (cancelEditBtn) cancelEditBtn.classList.add('hidden');
};

async function deleteExpense(id) {
    if (confirm('Delete this record?')) {
        const { error } = await _supabase.from('purchases').delete().eq('id', id);
        if (!error) fetchPurchases();
    }
}