// ====================== VENDORS & SIOs ======================

window.editVendor = async function(id) {
    const vendor = window.allVendors.find(v => v.id === id);
    if (!vendor) return;

    const value = prompt("Vendor Name", vendor.name || vendor.vendor_name || "");
    if (value === null) return;

    const trimmed = value.trim();
    if (!trimmed) {
        alert("Name cannot be empty");
        return;
    }

    const { error } = await _supabase
        .from("vendors")
        .update({ name: trimmed })
        .eq("id", id);

    if (error) {
        alert(error.message);
        return;
    }
    await loadVendors();
};

window.editSio = async function(id) {
    const sio = window.allSios.find(x => x.id === id);
    if (!sio) return;

    const code = prompt("SIO Code / Number", sio.code || sio.sio_code || "");
    if (code === null) return;

    const trimmedCode = code.trim();
    if (!trimmedCode) {
        alert("Code cannot be empty");
        return;
    }

    const desc = prompt("Description / Name", sio.description || sio.sio_description || "");
    if (desc === null) return;

    const { error } = await _supabase
        .from("sios")
        .update({
            code: trimmedCode,
            description: desc.trim() || null
        })
        .eq("id", id);

    if (error) {
        alert(error.message);
        return;
    }
    await loadSios();
};

async function loadVendors() {
    if (!window._supabase) return;
    const { data, error } = await _supabase.from('vendors').select('*').order('name');
    if (error) {
        console.error('loadVendors:', error);
        window.allVendors = [];
    } else {
        window.allVendors = data || [];
        console.log('Vendors loaded:', window.allVendors.length);
    }
    populatePayeeDropdown();
    renderVendorList();
}

async function loadSios() {
    if (!window._supabase) return;
    const { data, error } = await _supabase.from('sios').select('*').order('code');
    if (error) {
        console.error('loadSios:', error);
        window.allSios = [];
    } else {
        window.allSios = data || [];
        console.log('SIOs loaded:', window.allSios.length);
    }
    populateSioDropdown();
    renderSioList();
}

function populatePayeeDropdown() {
    const sel = document.getElementById('itemPayee');
    if (!sel) return;
    const current = sel.value;
    sel.innerHTML = '<option value="">— Select Payee —</option>';
    (window.allVendors || []).forEach(v => {
        const name = v.name || v.vendor_name || '';
        if (!name) return;
        const opt = document.createElement('option');
        opt.value = name;
        opt.textContent = name;
        sel.appendChild(opt);
    });
    if (current) sel.value = current;
}

function populateSioDropdown() {
    const sel = document.getElementById('itemSio');
    if (!sel) return;
    const current = sel.value;
    sel.innerHTML = '<option value="">— Select SIO —</option>';
    (window.allSios || []).forEach(s => {
        const code = s.code || s.sio_code || '';
        if (!code) return;
        const desc = s.description || s.sio_description || '';
        const opt = document.createElement('option');
        opt.value = code;
        opt.textContent = desc ? `${code} — ${desc}` : code;
        sel.appendChild(opt);
    });
    if (current) sel.value = current;
}

function renderVendorList() {
    const list = document.getElementById('vendorList');
    if (!list) return;
    list.innerHTML = '';
    (window.allVendors || []).forEach(v => {
        const name = v.name || v.vendor_name || '';
        if (!name) return;
        const li = document.createElement('li');
        li.className = 'flex justify-between items-center text-sm py-1 border-b border-slate-100 last:border-0';
        li.innerHTML = `
            <span class="font-medium text-slate-800">${name}</span>
            <div class="flex gap-3">
                <button type="button" onclick="editVendor(${v.id})" class="text-blue-600 text-xs hover:underline">Edit</button>
                <button type="button" onclick="deleteVendor(${v.id})" class="text-rose-500 text-xs hover:underline">Delete</button>
            </div>
        `;
        list.appendChild(li);
    });
}

function renderSioList() {
    const list = document.getElementById('sioList');
    if (!list) return;
    list.innerHTML = '';
    (window.allSios || []).forEach(s => {
        const code = s.code || s.sio_code || '';
        if (!code) return;
        const desc = s.description || s.sio_description || '';
        const label = desc ? `${code} — ${desc}` : code;
        const li = document.createElement('li');
        li.className = 'flex justify-between items-center text-sm py-1 border-b border-slate-100 last:border-0';
        li.innerHTML = `
            <span class="font-medium text-slate-800">${label}</span>
            <div class="flex gap-3">
                <button type="button" onclick="editSio(${s.id})" class="text-blue-600 text-xs hover:underline">Edit</button>
                <button type="button" onclick="deleteSio(${s.id})" class="text-rose-500 text-xs hover:underline">Delete</button>
            </div>
        `;
        list.appendChild(li);
    });
}

function setupVendorSioForms() {
    const vendorForm = document.getElementById('vendorForm');
    if (vendorForm && !vendorForm.dataset.listenerAttached) {
        vendorForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const name = document.getElementById('newVendorName')?.value.trim();
            if (!name) return;
            const { error } = await _supabase.from('vendors').insert([{ name, active: true }]);
            if (error) return alert('Error adding vendor: ' + error.message);
            document.getElementById('newVendorName').value = '';
            await loadVendors();
        });
        vendorForm.dataset.listenerAttached = 'true';
    }

    const sioForm = document.getElementById('sioForm');
    if (sioForm && !sioForm.dataset.listenerAttached) {
        sioForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const code = document.getElementById('newSioCode')?.value.trim();
            const description = document.getElementById('newSioDesc')?.value.trim() || null;
            if (!code) return;
            const { error } = await _supabase.from('sios').insert([{ code, description, active: true }]);
            if (error) return alert('Error adding SIO: ' + error.message);
            document.getElementById('newSioCode').value = '';
            document.getElementById('newSioDesc').value = '';
            await loadSios();
        });
        sioForm.dataset.listenerAttached = 'true';
    }
}

window.deleteVendor = async function (id) {
    if (!confirm('Delete this vendor?')) return;
    const { error } = await _supabase.from('vendors').delete().eq('id', id);
    if (error) return alert(error.message);
    await loadVendors();
};

window.deleteSio = async function (id) {
    if (!confirm('Delete this SIO?')) return;
    const { error } = await _supabase.from('sios').delete().eq('id', id);
    if (error) return alert(error.message);
    await loadSios();
};

// ---------- Robust initialization ----------
async function initVendorSio(attempt = 0) {
    const maxAttempts = 25;
    const delay = 200;

    if (!window._supabase ||
        !document.getElementById('vendorList') ||
        !document.getElementById('sioList')) {

        if (attempt < maxAttempts) {
            setTimeout(() => initVendorSio(attempt + 1), delay);
        } else {
            console.warn('initVendorSio: timed out waiting for Supabase or list elements');
        }
        return;
    }

    await loadVendors();
    await loadSios();

    // Safety re-renders
    setTimeout(() => {
        renderVendorList();
        renderSioList();
    }, 600);

    setTimeout(() => {
        renderVendorList();
        renderSioList();
    }, 1800);
}

document.addEventListener('DOMContentLoaded', () => {
    setupVendorSioForms();
});

window.addEventListener('load', () => {
    initVendorSio();
});

// Public API
window.loadVendors = loadVendors;
window.loadSios = loadSios;
window.populatePayeeDropdown = populatePayeeDropdown;
window.populateSioDropdown = populateSioDropdown;
window.renderVendorList = renderVendorList;
window.renderSioList = renderSioList;
window.initVendorSio = initVendorSio;