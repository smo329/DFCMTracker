function setupDetailsForm() {
    // Photo upload listener
    const photoInput = document.getElementById('personPhotoInput');
    if (photoInput && !photoInput.dataset.listenerAttached) {
        photoInput.addEventListener('change', function (e) {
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
        photoInput.dataset.listenerAttached = 'true';
    }

    // Form submit listener
    const form = document.getElementById('detailsForm');
    if (form && !form.dataset.listenerAttached) {
        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            if (!activeMemberRecord) return;

            const first = document.getElementById('personFirstName')?.value.trim() || '';
            const last  = document.getElementById('personLastName')?.value.trim() || '';
            const fullName = [first, last].filter(Boolean).join(' ');

            if (!fullName) {
                alert('First and/or Last name is required.');
                return;
            }

            const updateData = {
                name: fullName,
                linkblue: document.getElementById('personLinkBlue')?.value.trim() || '',
                is_active: document.getElementById('personActive')?.checked !== false,
                degrees: document.getElementById('personDegrees')?.value.trim() || '',
                job_title: document.getElementById('personJobTitle')?.value.trim() || '',
                title_description: document.getElementById('personTitleDescription')?.value.trim() || '',
                reports_to: document.getElementById('personReportsTo')?.value.trim() || '',
                area_of_responsibility: document.getElementById('personAreaOfResponsibility')?.value.trim() || '',
                clinic_phone: document.getElementById('personClinicPhone')?.value.trim() || '',
                work_phone: document.getElementById('personWorkPhone')?.value.trim() || '',
                phone: document.getElementById('personWorkPhone')?.value.trim() || '',
                cell: document.getElementById('personCell')?.value.trim() || '',
                pager: document.getElementById('personPager')?.value.trim() || '',
                work_phone_ip: document.getElementById('personWorkPhoneIP')?.value.trim() || '',
                email: document.getElementById('personEmail')?.value.trim() || '',
                start_date: document.getElementById('personStartDate')?.value || null,
                employee_end_date: document.getElementById('personEmployeeEndDate')?.value || null,
                residency_end_date: document.getElementById('personResidencyEndDate')?.value || null,
                promotion_date: document.getElementById('personPromotionDate')?.value || null,
                uk_sio: document.getElementById('personUkSio')?.value.trim() || '',
                npi: document.getElementById('personNpi')?.value.trim() || '',
                personnel_number: document.getElementById('personPersonnelNumber')?.value.trim() || '',
                role: document.getElementById('personRole')?.value || 'Staff',
                support_person: document.getElementById('personSupportPerson')?.value.trim() || '',
                location: document.getElementById('personLocation')?.value.trim() || '',
                room: document.getElementById('personRoom')?.value.trim() || '',
                mailbox: document.getElementById('personMailbox')?.value.trim() || '',
                team: document.getElementById('personTeam')?.value.trim() || 'NA',
                qi_topic: document.getElementById('personQiTopic')?.value.trim() || 'NA',
                notes: document.getElementById('personNotes')?.value.trim() || '',
                keys: document.getElementById('personKeys')?.value.trim() || '',
                date_updated: document.getElementById('personDateUpdated')?.value || null,
                note_about_update: document.getElementById('personNoteAboutUpdate')?.value.trim() || '',
                updated_by: document.getElementById('personUpdatedBy')?.value.trim() || '',
                photo: document.getElementById('personPhotoData')?.value || null
            };

            const { error } = await _supabase
                .from('team_members')
                .update(updateData)
                .eq('id', activeMemberRecord.id);

            if (!error) {
                Object.assign(activeMemberRecord, updateData);
                activePerson = fullName;
                lastSelectedPerson = fullName;
                localStorage.setItem('dfcm_last_person', fullName);
                const title = document.getElementById('workspacePersonTitle');
                if (title) title.textContent = activePerson;
                alert('Personal details updated successfully!');
            } else {
                console.error(error);
                alert('Error saving personal details: ' + (error.message || 'Unknown error'));
            }
        });
        form.dataset.listenerAttached = 'true';
    }
}

function loadPersonalDetails() {
    if (!activeMemberRecord) return;
    const m = activeMemberRecord;
    const { first, last } = splitName(m.name || activePerson || '');

    const set = (id, value) => {
        const el = document.getElementById(id);
        if (el) el.value = value ?? '';
    };
    const setChecked = (id, value) => {
        const el = document.getElementById(id);
        if (el) el.checked = value;
    };

    set('personFirstName', first);
    set('personLastName', last);
    set('personLinkBlue', m.linkblue);
    setChecked('personActive', m.is_active !== false);
    set('personDegrees', m.degrees);
    set('personJobTitle', m.job_title);
    set('personTitleDescription', m.title_description);
    set('personReportsTo', m.reports_to);
    set('personAreaOfResponsibility', m.area_of_responsibility);
    set('personClinicPhone', m.clinic_phone);
    set('personWorkPhone', m.work_phone || m.phone);
    set('personCell', m.cell);
    set('personPager', m.pager);
    set('personWorkPhoneIP', m.work_phone_ip);
    set('personEmail', m.email);
    set('personStartDate', m.start_date);
    set('personEmployeeEndDate', m.employee_end_date);
    set('personResidencyEndDate', m.residency_end_date);
    set('personPromotionDate', m.promotion_date);
    set('personUkSio', m.uk_sio);
    set('personNpi', m.npi);
    set('personPersonnelNumber', m.personnel_number);
    set('personRole', m.role || 'Staff');
    set('personSupportPerson', m.support_person);
    set('personLocation', m.location);
    set('personRoom', m.room);
    set('personMailbox', m.mailbox);
    set('personTeam', m.team || 'NA');
    set('personQiTopic', m.qi_topic || 'NA');
    set('personNotes', m.notes);
    set('personKeys', m.keys);
    set('personDateUpdated', m.date_updated);
    set('personNoteAboutUpdate', m.note_about_update);
    set('personUpdatedBy', m.updated_by);

    if (typeof setPhotoPreview === 'function') {
        setPhotoPreview(m.photo || '');
    }
}

// Make the setup function available globally
window.setupDetailsForm = setupDetailsForm;

// Try to set it up when the DOM is ready
document.addEventListener('DOMContentLoaded', setupDetailsForm);