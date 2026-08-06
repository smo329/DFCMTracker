async function fetchTeamMembers() {
    try {
        const { data } = await _supabase.from('team_members').select('*').order('name', { ascending: true });
        window.teamMembersList = data || [];
        const personnelDatalist = document.getElementById('personnel-datalist');
        const teamList = document.getElementById('teamList');
        personnelDatalist.innerHTML = '';
        teamList.innerHTML = '';

        if (window.teamMembersList.length > 0) {
            window.teamMembersList.forEach(m => {
                const option = document.createElement('option');
                option.value = m.name;
                personnelDatalist.appendChild(option);

                const li = document.createElement('li');
                li.className = 'flex justify-between items-center bg-white px-3 py-2 rounded-lg border border-slate-100 shadow-sm';
                li.innerHTML = `
                    <span class="font-medium text-slate-700 text-sm">${m.name}</span>
                    <button onclick="deleteMember(${m.id})" class="text-rose-500 hover:text-rose-700 text-xs font-bold px-2 py-1 bg-rose-50 rounded">Delete</button>
                `;
                teamList.appendChild(li);
            });
        } else {
            teamList.innerHTML = '<li class="text-slate-400 text-xs italic">No personnel added yet.</li>';
        }
    } catch (err) {
        console.error(err);
    }
}

async function fetchCostCenters() {
    try {
        const { data } = await _supabase.from('cost_centers').select('*').order('cost_center_number', { ascending: true });
        window.costCentersList = data || [];
        const costCentersDatalist = document.getElementById('cost-centers-datalist');
        const costCenterList = document.getElementById('costCenterList');
        costCentersDatalist.innerHTML = '';
        costCenterList.innerHTML = '';

        if (window.costCentersList.length > 0) {
            window.costCentersList.forEach(cc => {
                const option = document.createElement('option');
                option.value = cc.cost_center_number;
                option.label = cc.cc_name || '';
                costCentersDatalist.appendChild(option);

                const li = document.createElement('li');
                li.className = 'flex justify-between items-center bg-white px-3 py-2 rounded-lg border border-slate-100 shadow-sm';
                li.innerHTML = `
                    <div>
                        <span class="font-mono font-bold text-slate-800 text-xs">${cc.cost_center_number}</span>
                        <span class="text-slate-500 text-xs block">${cc.cc_name || 'No description'}</span>
                    </div>
                    <button onclick="deleteCostCenter(${cc.id})" class="text-rose-500 hover:text-rose-700 text-xs font-bold px-2 py-1 bg-rose-50 rounded">Delete</button>
                `;
                costCenterList.appendChild(li);
            });
        } else {
            costCenterList.innerHTML = '<li class="text-slate-400 text-xs italic">No cost centers defined. Please add one.</li>';
        }
    } catch (err) {
        console.error(err);
    }
}

document.getElementById('memberForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const nameInput = document.getElementById('newMemberName');
    const { error } = await _supabase.from('team_members').insert([{ name: nameInput.value.trim() }]);
    if (!error) {
        nameInput.value = '';
        fetchTeamMembers();
    } else {
        alert('Could not add member.');
    }
});

async function deleteMember(id) {
    if (confirm('Delete this person?')) {
        const { error } = await _supabase.from('team_members').delete().eq('id', id);
        if (!error) fetchTeamMembers();
    }
}

document.getElementById('costCenterForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const ccNum = document.getElementById('newCcNumber').value.trim();
    const ccName = document.getElementById('newCcName').value.trim();
    const { error } = await _supabase.from('cost_centers').insert([{ cost_center_number: ccNum, cc_name: ccName }]);
    if (!error) {
        document.getElementById('newCcNumber').value = '';
        document.getElementById('newCcName').value = '';
        fetchCostCenters();
    } else {
        alert('Could not save cost center: ' + error.message);
    }
});

async function deleteCostCenter(id) {
    if (confirm('Delete this cost center from the authorized list?')) {
        const { error } = await _supabase.from('cost_centers').delete().eq('id', id);
        if (!error) fetchCostCenters();
    }
}