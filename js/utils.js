function splitName(fullName) {
    if (!fullName) return { first: '', last: '' };
    const parts = fullName.trim().split(/\s+/);
    if (parts.length === 1) return { first: parts[0], last: '' };
    return { first: parts[0], last: parts.slice(1).join(' ') };
}

function setPhotoPreview(dataUrl) {
    const img = document.getElementById('personPhotoPreview');
    const placeholder = document.getElementById('personPhotoPlaceholder');
    const clearBtn = document.getElementById('personPhotoClear');
    const photoDataInput = document.getElementById('personPhotoData');

    if (dataUrl) {
        if (img) {
            img.src = dataUrl;
            img.classList.remove('hidden');
        }
        if (placeholder) placeholder.classList.add('hidden');
        if (clearBtn) clearBtn.classList.remove('hidden');
        if (photoDataInput) photoDataInput.value = dataUrl;
    } else {
        if (img) {
            img.src = '';
            img.classList.add('hidden');
        }
        if (placeholder) placeholder.classList.remove('hidden');
        if (clearBtn) clearBtn.classList.add('hidden');
        if (photoDataInput) photoDataInput.value = '';
    }
}

window.clearPersonPhoto = function () {
    setPhotoPreview('');
    const photoInput = document.getElementById('personPhotoInput');
    if (photoInput) photoInput.value = '';
};