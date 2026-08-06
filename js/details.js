document.getElementById('personPhotoInput').addEventListener('change', function (e) {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 1.5 * 1024 * 1024) {
        alert('Please choose an image under ~1.5 MB.');
        e.target.value = '';
        return;
    }
    const reader = new FileReader();
    reader.onload = function (ev) {
        setPhotoPreview(ev.target.result);
    };
    reader.readAsDataURL(file);
});

function loadPersonalDetails() {
    if (!activeMemberRecord) return;
    const m = activeMemberRecord;
    const { first, last } = splitName(m.name || activePerson);
    document.getElementById('personFirstName').value = first;
    document.getElementById('personLastName').value = last;
    document.getElementById('personLinkBlue').value = m.linkblue || '';
    document.getElementById('personActive').checked = m.is_active !== false;
    document.getElementById('personDegrees').value = m.degrees || '';
    document.getElementById('personJobTitle').value = m.job_title || '';
    document.getElementById('personTitleDescription').value = m.title_description || '';
    document.getElementById('personReportsTo').value = m.reports_to || '';
    document.getElementById('personAreaOfResponsibility').value = m.area_of_responsibility || '';
    document.getElementById('personClinicPhone').value = m.clinic_phone || '';
    document.getElementById('personWorkPhone').value = m.work_phone || m.phone || '';
    document.getElementById('personCell').value = m.cell || '';
    document.getElementById('personPager').value = m.pager || '';
    document.getElementById('personWorkPhoneIP').value = m.work_phone_ip || '';
    document.getElementById('personEmail').value = m.email || '';
    document.getElementById('personStartDate').value = m.start_date || '';
    document.getElementById('personEmployeeEndDate').value = m.employee_end_date || '';
    document.getElementById('personResidencyEndDate').value = m.residency_end_date || '';
    document.getElementById('personPromotionDate').value = m.promotion_date || '';
    document.getElementById('personUkSio').value = m.uk_sio || '';
    document.getElementById('personNpi').value = m.npi || '';
    document.getElementById('personPersonnelNumber').value = m.personnel_number || '';
    document.getElementById('personRole').value = m.role || 'Staff';
    document.getElementById('personSupportPerson').value = m.support_person || '';
    document.getElementById('personLocation').value = m.location || '';
    document.getElementById('personRoom').value = m.room || '';
    document.getElementById('personMailbox').value = m.mailbox || '';
    document.getElementById('personTeam').value = m.team || 'NA';
    document.getElementById('personQiTopic').value = m.qi_topic || 'NA';
    document.getElementById('personNotes').value = m.notes || '';
    document.getElementById('personKeys').value = m.keys || '';
    document.getElementById('personDateUpdated').value = m.date_updated || '';
    document.getElementById('personNoteAboutUpdate').value = m.note_about_update || '';
    document.getElementById('personUpdatedBy').value = m.updated_by || '';
    setPhotoPreview(m.photo || '');
}

document.getElementById('detailsForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!activeMemberRecord) return;

    const first = document.getElementById('personFirstName').value.trim();
    const last  = document.getElementById('personLastName').value.trim();
    const fullName = [first, last].filter(Boolean).join(' ');

    if (!fullName) {
        alert('First and/or Last name is required.');
        return;
    }

    const updateData = {
        name: fullName,
        linkblue: document.getElementById('personLinkBlue').value.trim(),
        is_active: document.getElementById('personActive').checked,
        degrees: document.getElementById('personDegrees').value.trim(),
        job_title: document.getElementById('personJobTitle').value.trim(),
        title_description: document.getElementById('personTitleDescription').value.trim(),
        reports_to: document.getElementById('personReportsTo').value.trim(),
        area_of_responsibility: document.getElementById('personAreaOfResponsibility').value.trim(),
        clinic_phone: document.getElementById('personClinicPhone').value.trim(),
        work_phone: document.getElementById('personWorkPhone').value.trim(),
        phone: document.getElementById('personWorkPhone').value.trim(),
        cell: document.getElementById('personCell').value.trim(),
        pager: document.getElementById('personPager').value.trim(),
        work_phone_ip: document.getElementById('personWorkPhoneIP').value.trim(),
        email: document.getElementById('personEmail').value.trim(),
        start_date: document.getElementById('personStartDate').value || null,
        employee_end_date: document.getElementById('personEmployeeEndDate').value || null,
        residency_end_date: document.getElementById('personResidencyEndDate').value || null,
        promotion_date: document.getElementById('personPromotionDate').value || null,
        uk_sio: document.getElementById('personUkSio').value.trim(),
        npi: document.getElementById('personNpi').value.trim(),
        personnel_number: document.getElementById('personPersonnelNumber').value.trim(),
        role: document.getElementById('personRole').value,
        support_person: document.getElementById('personSupportPerson').value.trim(),
        location: document.getElementById('personLocation').value.trim(),
        room: document.getElementById('personRoom').value.trim(),
        mailbox: document.getElementById('personMailbox').value.trim(),
        team: document.getElementById('personTeam').value.trim(),
        qi_topic: document.getElementById('personQiTopic').value.trim(),
        notes: document.getElementById('personNotes').value.trim(),
        keys: document.getElementById('personKeys').value.trim(),
        date_updated: document.getElementById('personDateUpdated').value || null,
        note_about_update: document.getElementById('personNoteAboutUpdate').value.trim(),
        updated_by: document.getElementById('personUpdatedBy').value.trim(),
        photo: document.getElementById('personPhotoData').value || null
    };

    const { error } = await _supabase.from('team_members').update(updateData).eq('id', activeMemberRecord.id);
    if (!error) {
        Object.assign(activeMemberRecord, updateData);
        activePerson = fullName;
        lastSelectedPerson = fullName;
        localStorage.setItem('dfcm_last_person', fullName);
        document.getElementById('workspacePersonTitle').textContent = activePerson;
        alert('Personal details updated successfully!');
    } else {
        console.error(error);
        alert('Error saving personal details: ' + (error.message || 'Unknown error'));
    }
});