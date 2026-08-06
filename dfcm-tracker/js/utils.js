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
    if (dataUrl) {
        img.src = dataUrl;
        img.classList.remove('hidden');
        placeholder.classList.add('hidden');
        clearBtn.classList.remove('hidden');
        document.getElementById('personPhotoData').value = dataUrl;
    } else {
        img.src = '';
        img.classList.add('hidden');
        placeholder.classList.remove('hidden');
        clearBtn.classList.add('hidden');
        document.getElementById('personPhotoData').value = '';
    }
}

window.clearPersonPhoto = function () {
    setPhotoPreview('');
    document.getElementById('personPhotoInput').value = '';
};