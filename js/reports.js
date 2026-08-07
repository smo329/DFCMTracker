async function fetchAllPurchasesGlobal() {
    const { data } = await _supabase.from('purchases').select('*');
    window.allPurchasesGlobal = data || [];
}

window.openGlobalCostCenterReport = async function () {
    const ccInputElem = document.getElementById('globalCostCenterSelect');
    if (!ccInputElem) return;
    const ccInput = ccInputElem.value.trim();
    if (!ccInput) {
        alert('Please select or type a cost center number.');
        return;
    }
    await fetchAllPurchasesGlobal();
    const filteredPurchases = window.allPurchasesGlobal.filter(p => String(p.cost_center) === String(ccInput));
    
    const modal = document.getElementById('globalCCReportModal');
    const title = document.getElementById('globalCCReportTitle');
    const content = document.getElementById('globalCCReportContent');
    const totalSpan = document.getElementById('globalCCReportTotal');
    
    if (title) title.textContent = `Cost Center Report: ${ccInput}`;
    if (modal) modal.classList.remove('hidden');
    
    let grandTotal = 0;
    if (!content) return;

    if (filteredPurchases.length === 0) {
        content.innerHTML = `<p class="text-slate-400 italic text-center py-6">No expenses found charged to Cost Center ${ccInput}.</p>`;
    } else {
        let html = `<table class="w-full text-left border-collapse"><thead><tr class="border-b text-xs text-slate-400 font-semibold uppercase"><th class="pb-2">Person</th><th class="pb-2">Item</th><th class="pb-2">Category</th><th class="pb-2 text-right">Amount</th></tr></thead><tbody class="divide-y divide-slate-100">`;
        filteredPurchases.forEach(p => {
            grandTotal += parseFloat(p.cost || 0);
            html += `<tr>
                <td class="py-2.5 font-medium text-slate-900">${p.buyer}</td>
                <td class="py-2.5">${p.item}<span class="block text-xs text-slate-400">${p.created_at ? p.created_at.split('T')[0] : ''}</span></td>
                <td class="py-2.5"><span class="bg-slate-100 text-xs px-2 py-0.5 rounded">${p.category}</span></td>
                <td class="py-2.5 text-right font-bold">$${parseFloat(p.cost).toFixed(2)}</td>
            </tr>`;
        });
        html += `</tbody></table>`;
        content.innerHTML = html;
    }
    if (totalSpan) totalSpan.textContent = `Total Expenses: $${grandTotal.toFixed(2)}`;
};

window.closeGlobalCCReportModal = function () {
    const modal = document.getElementById('globalCCReportModal');
    if (modal) modal.classList.add('hidden');
};

window.openOOOReportModal = function () {
    const modal = document.getElementById('oooReportModal');
    const content = document.getElementById('oooReportContent');
    if (modal) modal.classList.remove('hidden');
    if (!content) return;

    const summary = {};
    (window.allOOO || []).forEach(o => {
        const fy = o.fiscal_year || '2027';
        if (!summary[fy]) summary[fy] = { totalDays: 0, types: {} };
        summary[fy].totalDays += parseFloat(o.days_out || 0);
        if (!summary[fy].types[o.absence_type]) summary[fy].types[o.absence_type] = 0;
        summary[fy].types[o.absence_type] += parseFloat(o.days_out || 0);
    });
    
    let html = `<h4 class="font-bold text-slate-800">Absence Summary for ${window.activePerson || ''}</h4>`;
    if (Object.keys(summary).length === 0) {
        html += `<p class="text-slate-400 italic">No records found.</p>`;
    } else {
        for (const [fy, data] of Object.entries(summary)) {
            html += `<div class="bg-slate-50 p-3 rounded-xl border border-slate-200 mt-2"><div class="flex justify-between font-bold text-slate-900 border-b pb-1 mb-2"><span>FY: ${fy}</span><span class="text-teal-700">${data.totalDays} Total Days</span></div><ul class="space-y-1 text-xs text-slate-600">`;
            for (const [type, days] of Object.entries(data.types)) {
                html += `<li class="flex justify-between"><span>• ${type}:</span> <span class="font-semibold">${days} days</span></li>`;
            }
            html += `</ul></div>`;
        }
    }
    content.innerHTML = html;
};

window.closeOOOReportModal = function () {
    const modal = document.getElementById('oooReportModal');
    if (modal) modal.classList.add('hidden');
};

window.printSingleClinic = function (id) {
    const item = (window.allClinicChanges || []).find(c => c.id === id);
    if (!item) return;
    
    const printSlip = document.getElementById('printSlipContent');
    if (!printSlip) {
        console.warn('Element #printSlipContent not found.');
        return;
    }

    printSlip.innerHTML = `
        <div class="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3">
            <div class="grid grid-cols-2 gap-2 text-xs text-slate-500 uppercase font-semibold">
                <div>Faculty / Provider: <span class="text-slate-900 block font-bold text-sm">${window.activePerson || ''}</span></div>
                <div>Fiscal Year: <span class="text-slate-900 block font-bold text-sm">${item.fiscal_year || ''}</span></div>
            </div>
            <div>
                <span class="text-xs uppercase font-semibold text-slate-500">Clinic Name & Location:</span>
                <p class="text-base font-bold text-slate-900">${item.clinic_name || ''}</p>
            </div>
            <div class="grid grid-cols-2 gap-2">
                <div>
                    <span class="text-xs uppercase font-semibold text-slate-500">Change Type:</span>
                    <p class="font-medium text-sky-700">${item.change_type || ''}</p>
                </div>
                <div>
                    <span class="text-xs uppercase font-semibold text-slate-500">Effective Date:</span>
                    <p class="font-medium text-slate-900">${item.effective_date || ''}</p>
                </div>
            </div>
            <div>
                <span class="text-xs uppercase font-semibold text-slate-500">Status:</span>
                <p class="font-medium text-slate-900">${item.status || ''}</p>
            </div>
            <div>
                <span class="text-xs uppercase font-semibold text-slate-500">Notes / Details:</span>
                <p class="text-slate-700 bg-white p-3 rounded-lg border text-sm mt-1">${item.notes || 'None provided.'}</p>
            </div>
        </div>
    `;
    window.print();
};

window.printSelectedClinics = function () {
    const checkedBoxes = document.querySelectorAll('.clinic-select-checkbox:checked');
    if (checkedBoxes.length === 0) {
        alert('Please select at least one clinic request using the checkboxes in the table to print.');
        return;
    }

    const printSlip = document.getElementById('printSlipContent');
    if (!printSlip) {
        console.warn('Element #printSlipContent not found.');
        return;
    }

    let html = `<h3 class="font-bold text-base text-slate-900 mb-4">Clinic Change Requests for ${window.activePerson || ''}</h3><div class="space-y-4">`;
    checkedBoxes.forEach(cb => {
        const item = (window.allClinicChanges || []).find(c => String(c.id) === String(cb.value));
        if (item) {
            html += `
                <div class="p-3 border rounded-lg bg-slate-50 space-y-1 text-xs">
                    <div class="flex justify-between font-bold text-slate-900 text-sm">
                        <span>${item.clinic_name || ''}</span>
                        <span class="text-sky-700">${item.effective_date || ''}</span>
                    </div>
                    <div><b>Type:</b> ${item.change_type || ''} | <b>Status:</b> ${item.status || ''} | <b>FY:</b> ${item.fiscal_year || ''}</div>
                    <div><b>Notes:</b> ${item.notes || 'None'}</div>
                </div>
            `;
        }
    });
    html += `</div>`;

    printSlip.innerHTML = html;
    printSlip.classList.remove('hidden');
    printSlip.classList.add('print-only');

    // Give the browser a tick to apply the content, then print
    setTimeout(() => {
        window.print();
        // Restore after print dialog closes
        printSlip.classList.add('hidden');
        printSlip.classList.remove('print-only');
        printSlip.innerHTML = '';
    }, 50);
};

window.printClinicReport = function () {
    const content = document.getElementById('clinicReportContent');
    const printSlip = document.getElementById('printSlipContent');
    if (!content || !printSlip) return;

    // Copy the summary into the print-only area
    printSlip.innerHTML = `
        <div class="p-4">
            ${content.innerHTML}
        </div>
    `;
    printSlip.classList.remove('hidden');
    printSlip.classList.add('print-only');

    setTimeout(() => {
        window.print();
        printSlip.classList.add('hidden');
        printSlip.classList.remove('print-only');
        printSlip.innerHTML = '';
    }, 50);
};

window.openClinicReportModal = function () {
    const modal = document.getElementById('clinicReportModal');
    const content = document.getElementById('clinicReportContent');
    if (modal) modal.classList.remove('hidden');
    if (!content) return;

    let html = `<h4 class="font-bold text-slate-800">All Clinic Changes for ${window.activePerson || ''}</h4>`;
    if (!window.allClinicChanges || window.allClinicChanges.length === 0) {
        html += `<p class="text-slate-400 italic">No records found.</p>`;
    } else {
        html += `<ul class="space-y-2 mt-2">`;
        window.allClinicChanges.forEach(c => {
            html += `<li class="bg-slate-50 p-2.5 rounded-lg border text-xs"><b>${c.effective_date || ''}</b> - ${c.clinic_name || ''} (${c.change_type || ''}) - <span class="text-sky-700 font-semibold">${c.status || ''}</span></li>`;
        });
        html += `</ul>`;
    }
    content.innerHTML = html;
};

window.closeClinicReportModal = function () {
    const modal = document.getElementById('clinicReportModal');
    if (modal) modal.classList.add('hidden');
};

window.printExpenseReport = function () {
  const body = document.getElementById('personTableBody');
  const total = document.getElementById('personGrandTotal')?.textContent || '$0.00';
  const printSlip = document.getElementById('printSlipContent');
  if (!printSlip) return;

  printSlip.innerHTML = `
    <h3 class="font-bold text-lg mb-2">Expense Report — ${window.activePerson || ''}</h3>
    <p class="mb-4 font-semibold">Total Spent: ${total}</p>
    <table class="w-full text-left text-sm border-collapse">
      <thead>
        <tr class="border-b text-xs uppercase text-slate-500">
          <th class="pb-2">Date & Details</th>
          <th class="pb-2">Category</th>
          <th class="pb-2">Cost Center</th>
          <th class="pb-2">Pay Type</th>
          <th class="pb-2 text-right">Amount</th>
        </tr>
      </thead>
      <tbody>${body ? body.innerHTML : ''}</tbody>
    </table>
  `;
  // strip action buttons from the clone
  printSlip.querySelectorAll('.no-print, td:last-child button').forEach(el => {
    const cell = el.closest('td');
    if (cell && cell.cellIndex === 5) cell.remove();
    else if (el.tagName === 'BUTTON') el.remove();
  });

  printSlip.classList.remove('hidden');
  setTimeout(() => {
    window.print();
    printSlip.classList.add('hidden');
    printSlip.innerHTML = '';
  }, 50);
};