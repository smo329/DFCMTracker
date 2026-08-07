window.editMember = async function(id,currentName){

    const name = prompt("Edit personnel name:", currentName);

    if(name===null) return;

    if(!name.trim()) return;

    const {error} = await _supabase
        .from("team_members")
        .update({
            name:name.trim()
        })
        .eq("id",id);

    if(error){
        alert(error.message);
        return;
    }

    fetchTeamMembers();

}

window.editCostCenter = async function(id){

    const cc = window.costCentersList.find(x=>x.id===id);

    if(!cc) return;

    const number = prompt(
        "Cost Center Number",
        cc.cost_center_number
    );

    if(number===null) return;

    const name = prompt(
        "Description",
        cc.cc_name || ""
    );

    if(name===null) return;

    const {error} = await _supabase
        .from("cost_centers")
        .update({
            cost_center_number:number,
            cc_name:name
        })
        .eq("id",id);

    if(error){
        alert(error.message);
        return;
    }

    fetchCostCenters();

}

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
                    <div class="flex gap-2">
    <button
        onclick="editMember(${m.id}, '${m.name.replace(/'/g,"\\'")}')"
        class="text-blue-600 text-xs font-bold">
        Edit
    </button>

    <button
        onclick="deleteMember(${m.id})"
        class="text-rose-500 text-xs font-bold">
        Delete
    </button>
</div>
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
                    <div class="flex gap-2">
    <button onclick="editCostCenter(${cc.id})">Edit</button>
    <button onclick="deleteCostCenter(${cc.id})">Delete</button>
</div>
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

document.getElementById('vendorForm')?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const name = document.getElementById('newVendorName')?.value.trim();
  if (!name) return;
  const { error } = await _supabase.from('vendors').insert([{ name, active: true }]);
  if (error) {
    alert('Error adding vendor: ' + error.message);
    return;
  }
  document.getElementById('newVendorName').value = '';
  if (typeof loadVendors === 'function') await loadVendors();
  if (typeof renderVendorList === 'function') renderVendorList();
});

document.getElementById('sioForm')?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const code = document.getElementById('newSioCode')?.value.trim();
  const description = document.getElementById('newSioDesc')?.value.trim();
  if (!code) return;
  const { error } = await _supabase.from('sios').insert([{ code, description, active: true }]);
  if (error) {
    alert('Error adding SIO: ' + error.message);
    return;
  }
  document.getElementById('newSioCode').value = '';
  document.getElementById('newSioDesc').value = '';
  if (typeof loadSios === 'function') await loadSios();
  if (typeof renderSioList === 'function') renderSioList();
});

async function deleteCostCenter(id) {
    if (confirm('Delete this cost center from the authorized list?')) {
        const { error } = await _supabase.from('cost_centers').delete().eq('id', id);
        if (!error) fetchCostCenters();
    }
}