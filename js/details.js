document.getElementById('personPhotoInput')?.addEventListener('change', function (e) {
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

        const photoData = document.getElementById('personPhotoData');
        if (photoData) {
            photoData.value = ev.target.result;
        }
    };

    reader.readAsDataURL(file);
});


// Safe field updater
function setField(id, value = '') {
    const el = document.getElementById(id);

    if (!el) return;

    if (el.type === 'checkbox') {
        el.checked = Boolean(value);
    } else {
        el.value = value ?? '';
    }
}


function getField(id) {
    const el = document.getElementById(id);
    return el ? el.value.trim() : '';
}



function loadPersonalDetails() {
    try {
        if (!activeMemberRecord) return;

        const m = activeMemberRecord;


        const { first, last } = splitName(m.name || activePerson || '');

        setField('personFirstName', first);
        setField('personLastName', last);


        setField('personLinkBlue', m.linkblue);

        setField('personActive', m.is_active !== false);


        setField('personDegrees', m.degrees);
        setField('personJobTitle', m.job_title);
        setField('personTitleDescription', m.title_description);

        setField('personReportsTo', m.reports_to);
        setField('personAreaOfResponsibility', m.area_of_responsibility);


        setField('personClinicPhone', m.clinic_phone);

        setField('personWorkPhone', m.work_phone || m.phone);

        setField('personCell', m.cell);
        setField('personPager', m.pager);

        setField('personWorkPhoneIP', m.work_phone_ip);

        setField('personEmail', m.email);


        setField('personStartDate', m.start_date);

        setField('personEmployeeEndDate', m.employee_end_date);

        setField('personResidencyEndDate', m.residency_end_date);

        setField('personPromotionDate', m.promotion_date);



        setField('personUkSio', m.uk_sio);

        setField('personNpi', m.npi);

        setField('personPersonnelNumber', m.personnel_number);



        setField('personRole', m.role || 'Staff');

        setField('personSupportPerson', m.support_person);



        setField('personLocation', m.location);

        setField('personRoom', m.room);

        setField('personMailbox', m.mailbox);



        setField('personTeam', m.team || 'NA');

        setField('personQiTopic', m.qi_topic || 'NA');



        setField('personNotes', m.notes);

        setField('personKeys', m.keys);



        setField('personDateUpdated', m.date_updated);

        setField('personNoteAboutUpdate', m.note_about_update);

        setField('personUpdatedBy', m.updated_by);



        setPhotoPreview(m.photo || '');

        const photoData = document.getElementById('personPhotoData');

        if (photoData) {
            photoData.value = m.photo || '';
        }


    } catch (err) {
        console.error('Error loading personal details:', err);
    }
}





document.getElementById('detailsForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();


    try {

        if (!activeMemberRecord) {
            alert('Please select a person first.');
            return;
        }



        const first = getField('personFirstName');

        const last = getField('personLastName');


        const fullName = [first, last]
            .filter(Boolean)
            .join(' ');



        if (!fullName) {
            alert('First and/or Last name is required.');
            return;
        }



        const updateData = {

            name: fullName,


            linkblue: getField('personLinkBlue'),

            is_active:
                document.getElementById('personActive')?.checked ?? true,



            degrees: getField('personDegrees'),

            job_title: getField('personJobTitle'),

            title_description: getField('personTitleDescription'),



            reports_to: getField('personReportsTo'),

            area_of_responsibility:
                getField('personAreaOfResponsibility'),



            clinic_phone: getField('personClinicPhone'),


            work_phone: getField('personWorkPhone'),

            phone: getField('personWorkPhone'),


            cell: getField('personCell'),

            pager: getField('personPager'),


            work_phone_ip: getField('personWorkPhoneIP'),



            email: getField('personEmail'),



            start_date:
                document.getElementById('personStartDate')?.value || null,


            employee_end_date:
                document.getElementById('personEmployeeEndDate')?.value || null,


            residency_end_date:
                document.getElementById('personResidencyEndDate')?.value || null,


            promotion_date:
                document.getElementById('personPromotionDate')?.value || null,



            uk_sio: getField('personUkSio'),

            npi: getField('personNpi'),

            personnel_number:
                getField('personPersonnelNumber'),



            role:
                document.getElementById('personRole')?.value || 'Staff',



            support_person:
                getField('personSupportPerson'),



            location:
                getField('personLocation'),

            room:
                getField('personRoom'),

            mailbox:
                getField('personMailbox'),



            team:
                getField('personTeam'),


            qi_topic:
                getField('personQiTopic'),



            notes:
                getField('personNotes'),


            keys:
                getField('personKeys'),



            date_updated:
                document.getElementById('personDateUpdated')?.value || null,


            note_about_update:
                getField('personNoteAboutUpdate'),


            updated_by:
                getField('personUpdatedBy'),



            photo:
                document.getElementById('personPhotoData')?.value || null

        };




        const { error } = await _supabase

            .from('team_members')

            .update(updateData)

            .eq('id', activeMemberRecord.id);



        if (error) {

            throw error;

        }




        Object.assign(activeMemberRecord, updateData);



        activePerson = fullName;

        lastSelectedPerson = fullName;



        localStorage.setItem(
            'dfcm_last_person',
            fullName
        );



        const title =
            document.getElementById('workspacePersonTitle');


        if (title) {

            title.textContent = activePerson;

        }



        alert('Personal details updated successfully!');



        if (typeof fetchTeamMembers === 'function') {

            fetchTeamMembers();

        }



    } catch (err) {


        console.error('Save error:', err);


        alert(
            'Error saving personal details: ' +
            (err.message || 'Unknown error')
        );

    }

});