function encodeLocalStorage(data) {
    return JSON.stringify(data);
}
function decodeLocalStorage(encodedData) {
    return JSON.parse(encodedData);
}

function getStorageItemName() {
    if (typeof (Storage) === "undefined" || !UserId || UserId < 0) {
        return null;
    }
    return 'u.' + UserId;
}

function getFormStorage() {
    var itemName = getStorageItemName();
    if (!itemName) {
        return null;
    }
    var json = localStorage.getItem(itemName);
    if (!json) {
        return null;
    }
    var storedData = decodeLocalStorage(json);
    var forms = storedData.forms;
    if (forms && typeof (forms) == typeof ({})) {
        var formStorage = forms[FormName];
        return formStorage;
    }
    return null;
}

function getFormStorageFieldLastValue(name) {
    var formStorage = getFormStorage();
    var key = name ? '_' + name : 'fieldLastValue';
    if (formStorage && formStorage[key]) {
        return formStorage[key];
    }
    return null;
}

function setFormStorageFieldLastValue(fields, name) {
    var itemName = getStorageItemName();
    if (!itemName) {
        return null;
    }

    var json = localStorage.getItem(itemName);
    if (!json) {
        localStorage.setItem(itemName, encodeLocalStorage({}));
        json = localStorage.getItem(itemName);
    }
    var storedData = decodeLocalStorage(json);

    var forms = storedData.forms;
    if (!forms || typeof (forms) !== typeof ({})) {
        storedData.forms = {};
        forms = storedData.forms;
    }

    if (!forms[FormName]) {
        forms[FormName] = {};
    }
    var key = name ? '_' + name : 'fieldLastValue';
    forms[FormName][key] = fields;
    localStorage.setItem(itemName, encodeLocalStorage(storedData));
    return;
}

function getOriginalContextmenu() {
    var localStorageUserData = localStorage.user ? JSON.parse(localStorage.user) : {};
    return UserId > 0
        && localStorageUserData[UserId] != null
        && (localStorageUserData[UserId].originalContextmenu === true);
}

function setOriginalContextmenu(value) {
    var localStorageUserData = localStorage.user ? JSON.parse(localStorage.user) : {};
    localStorageUserData[UserId] = localStorageUserData[UserId] || {};
    localStorageUserData[UserId].originalContextmenu = !!value;
    localStorage.user = JSON.stringify(localStorageUserData);
}

function getEPrescriptionStyle() {
    var localStorageUserData = localStorage.user ? JSON.parse(localStorage.user) : {};
    return UserId > 0
        && localStorageUserData[UserId] != null
        && (localStorageUserData[UserId].ePrescriptionStyle > 0)
        ? localStorageUserData[UserId].ePrescriptionStyle
        : 0;
}

function setEPrescriptionStyle(value) {
    var localStorageUserData = localStorage.user ? JSON.parse(localStorage.user) : {};
    localStorageUserData[UserId] = localStorageUserData[UserId] || {};
    if (value == null) {
        delete localStorageUserData[UserId].ePrescriptionStyle;
    } else {
        localStorageUserData[UserId].ePrescriptionStyle = value;
    }
    localStorage.user = JSON.stringify(localStorageUserData);
}

function getRepeatableTemplateUserFilter() {
    var localStorageUserData = localStorage.user ? JSON.parse(localStorage.user) : {};
    return UserId > 0
        && localStorageUserData[UserId] != null
        && (localStorageUserData[UserId].repeatableTemplateUserFilter > 0 || localStorageUserData[UserId].repeatableTemplateUserFilter === '0')
        ? localStorageUserData[UserId].repeatableTemplateUserFilter
        : 1;
}

function setRepeatableTemplateUserFilter(value) {
    var localStorageUserData = localStorage.user ? JSON.parse(localStorage.user) : {};
    localStorageUserData[UserId] = localStorageUserData[UserId] || {};
    if (value == null) {
        delete localStorageUserData[UserId].repeatableTemplateUserFilter;
    } else {
        localStorageUserData[UserId].repeatableTemplateUserFilter = value;
    }
    localStorage.user = JSON.stringify(localStorageUserData);
}
