// Safely set date helper when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    const itemDateEl = document.getElementById('itemDate');
    if (itemDateEl) itemDateEl.valueAsDate = new Date();
});

async function fetchPurchases() {
    if (!window._supabase) return;
    const { data } = await _supabase.from('purchases').select('*').order('created_at', { ascending: false });
    window.allPurchases = data || [];
    await renderPersonExpenses();
}

async function fetchPersonBudgets() {
    if (!window._supabase || !activePerson) {
        window.personBudgets = [];
        return;
    }
    const { data, error } = await _supabase
        .from('person_budgets')
        .select('*')
        .eq('person', activePerson)
        .order('fiscal_year', { ascending: false });
    
    if (error) {
        console.error('fetchPersonBudgets:', error);
        window.personBudgets = [];
    } else {
        window.personBudgets = data || [];
    }
}

async function renderPersonExpenses() {
    if (!activePerson) return;

    await fetchPersonBudgets();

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

    renderCostCenterBalances(personPurchases);
}

function renderCostCenterBalances(personPurchases) {
    const container = document.getElementById('personBudgetSummary');
    if (!container) return;

    const spentMap = {};
    personPurchases.forEach(p => {
        const cc = String(p.cost_center || '').trim();
        const fy = p.fiscal_year || 2027;
        if (!cc) return;
        const key = `${cc}|${fy}`;
        spentMap[key] = (spentMap[key] || 0) + parseFloat(p.cost || 0);
    });

    const rows = [];
    const seen = new Set();

    (window.personBudgets || []).forEach(b => {
        const key = `${b.cost_center}|${b.fiscal_year}`;
        seen.add(key);
        const spent = spentMap[key] || 0;
        const remaining = parseFloat(b.budget) - spent;
        rows.push({
            cost_center: b.cost_center,
            fiscal_year: b.fiscal_year,
            budget: parseFloat(b.budget),
            spent,
            remaining,
            name: getCostCenterName(b.cost_center)
        });
    });

    Object.keys(spentMap).forEach(key => {
        if (seen.has(key)) return;
        const [cc, fy] = key.split('|');
        const spent = spentMap[key];
        rows.push({
            cost_center: cc,
            fiscal_year: parseInt(fy),
            budget: 0,
            spent,
            remaining: 0 - spent,
            name: getCostCenterName(cc)
        });
    });

    rows.sort((a, b) => {
        if (b.fiscal_year !== a.fiscal_year) return b.fiscal_year - a.fiscal_year;
        return String(a.cost_center).localeCompare(String(b.cost_center));
    });

    if (rows.length === 0) {
        container.innerHTML = `<div class="text-sm text-slate-400 italic">No cost center budgets defined for this person yet.</div>`;
        return;
    }

    let html = `
    <div class="overflow-x-auto">
      <table class="min-w-full text-xs border-collapse">
        <thead>
          <tr class="bg-slate-100 text-slate-600">
            <th class="px-2 py-1.5 text-left font-semibold whitespace-nowrap">Budget − Spent</th>
            <th class="px-2 py-1.5 text-left font-semibold whitespace-nowrap">Cost Ctr #</th>
            <th class="px-2 py-1.5 text-left font-semibold whitespace-nowrap">Cost Center Name</th>
            <th class="px-2 py-1.5 text-left font-semibold">FY</th>
            <th class="px-2 py-1.5 text-right font-semibold">Budget</th>
            <th class="px-2 py-1.5 text-right font-semibold">Amount Spent</th>
          </tr>
        </thead>
        <tbody>
    `;

    rows.forEach(r => {
        const remainingClass = r.remaining < 0 
            ? 'bg-rose-100 text-rose-800 font-bold' 
            : r.remaining > 0 
                ? 'bg-emerald-50 text-emerald-800 font-medium' 
                : 'text-slate-700';

        html += `
          <tr class="border-b border-slate-100 hover:bg-slate-50">
            <td class="px-2 py-1.5 ${remainingClass}">${formatMoney(r.remaining)}</td>
            <td class="px-2 py-1.5 font-mono">${r.cost_center}</td>
            <td class="px-2 py-1.5 truncate max-w-[180px]" title="${r.name}">${r.name}</td>
            <td class="px-2 py-1.5">${r.fiscal_year}</td>
            <td class="px-2 py-1.5 text-right">${formatMoney(r.budget)}</td>
            <td class="px-2 py-1.5 text-right">${formatMoney(r.spent)}</td>
          </tr>
        `;
    });

    html += `
        </tbody>
      </table>
    </div>
    `;

    container.innerHTML = html;
}

function getCostCenterName(number) {
    if (!number) return '—';
    const found = (window.costCentersList || []).find(c => 
        String(c.cost_center_number) === String(number) || 
        String(c.number) === String(number)
    );
    return found 
        ? (found.cost_center_name || found.name || found.description || '—') 
        : '—';
}

function formatMoney(val) {
    const num = parseFloat(val) || 0;
    const formatted = Math.abs(num).toLocaleString('en-US', { style: 'currency', currency: 'USD' });
    return num < 0 ? `(${formatted})` : formatted;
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
                created_at: document.getElementById('itemDate')?.value,
                category: document.getElementById('itemCategory')?.value,
                pay_type: document.getElementById('payType')?.value,
                cost_center: document.getElementById('costCenterInput')?.value,
                fiscal_year: document.getElementById('fiscalYear')?.value,
                pay_status: document.getElementById('payStatus')?.value,
                status: document.getElementById('itemStatus')?.value,
                notes: document.getElementById('itemNotes')?.value,
                daily_code: document.getElementById('itemDailyCode')?.value || null,
                sio: document.getElementById('itemSio')?.value || null,
                payee: document.getElementById('itemPayee')?.value || null,
                person_entering: document.getElementById('itemPersonEntering')?.value || null,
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

// ---- Load dropdowns ----
async function loadVendors() {
  const { data } = await _supabase.from('vendors').select('*').eq('active', true).order('name');
  window.allVendors = data || [];
  const sel = document.getElementById('itemPayee');
  if (!sel) return;
  const current = sel.value;
  sel.innerHTML = '<option value="">— Select Payee —</option>';
  window.allVendors.forEach(v => {
    sel.innerHTML += `<option value="${v.name}">${v.name}</option>`;
  });
  if (current) sel.value = current;
}

async function loadSios() {
  const { data } = await _supabase.from('sios').select('*').eq('active', true).order('code');
  window.allSios = data || [];
  const sel = document.getElementById('itemSio');
  if (!sel) return;
  const current = sel.value;
  sel.innerHTML = '<option value="">— Select SIO —</option>';
  window.allSios.forEach(s => {
    const label = s.description ? `${s.code} — ${s.description}` : s.code;
    sel.innerHTML += `<option value="${s.code}">${label}</option>`;
  });
  if (current) sel.value = current;
}

// ---- Auto Person Entering ----
async function setPersonEntering() {
  const el = document.getElementById('itemPersonEntering');
  if (!el || !window._supabase) return;
  const { data: { session } } = await window._supabase.auth.getSession();
  if (!session?.user) return;
  const meta = session.user.user_metadata || {};
  el.value = meta.full_name || session.user.email?.split('@')[0] || session.user.email || '';
}

window.setPersonEntering = setPersonEntering;

async function deleteExpense(id) {
    if (confirm('Delete this record?')) {
        const { error } = await _supabase.from('purchases').delete().eq('id', id);
        if (!error) fetchPurchases();
    }
}

// ====================== PERSON BUDGET ADMIN ======================

async function loadAllBudgets() {
    if (!window._supabase) return;
    const { data, error } = await _supabase
        .from('person_budgets')
        .select('*')
        .order('person')
        .order('fiscal_year', { ascending: false });
    
    if (error) {
        console.error('loadAllBudgets:', error);
        window.allPersonBudgets = [];
    } else {
        window.allPersonBudgets = data || [];
    }
    renderBudgetAdminList();
}

function renderBudgetAdminList() {
    const list = document.getElementById('budgetList');
    if (!list) return;
    list.innerHTML = '';

    (window.allPersonBudgets || []).forEach(b => {
        const name = getCostCenterName(b.cost_center);
        const li = document.createElement('li');
        li.className = 'flex justify-between items-center py-1.5 border-b border-slate-100 last:border-0';
        li.innerHTML = `
            <div class="min-w-0">
                <span class="font-medium text-slate-800">${b.person}</span>
                <span class="text-xs text-slate-500 block truncate">
                    ${b.cost_center} ${name !== '—' ? '— ' + name : ''} • FY ${b.fiscal_year} • $${parseFloat(b.budget).toFixed(2)}
                </span>
            </div>
            <div class="flex gap-2 shrink-0">
                <button type="button" onclick="editBudget(${b.id})" class="text-blue-600 text-xs hover:underline">Edit</button>
                <button type="button" onclick="deleteBudget(${b.id})" class="text-rose-500 text-xs hover:underline">Delete</button>
            </div>
        `;
        list.appendChild(li);
    });
}

window.editBudget = async function(id) {
    const b = (window.allPersonBudgets || []).find(x => x.id === id);
    if (!b) return;

    const amount = prompt('Budget amount', b.budget);
    if (amount === null) return;

    const num = parseFloat(amount);
    if (isNaN(num) || num < 0) {
        alert('Please enter a valid positive number');
        return;
    }

    const { error } = await _supabase
        .from('person_budgets')
        .update({ budget: num })
        .eq('id', id);

    if (error) {
        alert(error.message);
        return;
    }
    await loadAllBudgets();
    if (typeof renderPersonExpenses === 'function') renderPersonExpenses();
};

window.deleteBudget = async function(id) {
    if (!confirm('Delete this budget entry?')) return;
    const { error } = await _supabase.from('person_budgets').delete().eq('id', id);
    if (error) {
        alert(error.message);
        return;
    }
    await loadAllBudgets();
    if (typeof renderPersonExpenses === 'function') renderPersonExpenses();
};

function setupBudgetForm() {
    const form = document.getElementById('budgetForm');
    if (!form || form.dataset.listenerAttached) return;

    form.addEventListener('submit', async (e) => {
        e.preventDefault();

        const person = document.getElementById('budgetPerson')?.value.trim();
        const cost_center = document.getElementById('budgetCostCenter')?.value.trim();
        const fiscal_year = parseInt(document.getElementById('budgetFiscalYear')?.value) || 2027;
        const budget = parseFloat(document.getElementById('budgetAmount')?.value);

        if (!person || !cost_center || isNaN(budget)) {
            alert('Please fill in Person, Cost Center and a valid Budget amount');
            return;
        }

        const { error } = await _supabase
            .from('person_budgets')
            .upsert(
                { person, cost_center, fiscal_year, budget },
                { onConflict: 'person,cost_center,fiscal_year' }
            );

        if (error) {
            alert('Error saving budget: ' + error.message);
            return;
        }

        document.getElementById('budgetPerson').value = '';
        document.getElementById('budgetCostCenter').value = '';
        document.getElementById('budgetAmount').value = '';

        await loadAllBudgets();
        if (typeof renderPersonExpenses === 'function') renderPersonExpenses();
        alert('Budget saved');
    });

    form.dataset.listenerAttached = 'true';
}

document.addEventListener('DOMContentLoaded', () => {
    setupBudgetForm();
});

// Public helpers
window.loadAllBudgets = loadAllBudgets;
window.fetchPurchases = fetchPurchases;
window.renderPersonExpenses = renderPersonExpenses;