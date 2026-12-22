var modalTimeout = 0;
var GnscPage = false;
var isAnyChange = false;

// PDF rendering: <html data-pdf-ready> tells a PDF generator to wait until the form says it is ready ("true") or failed ("error").
window.IsPdfRender = /[?&](forPdf|PrintPdf)=1(&|$)/.test(location.search);
if (window.IsPdfRender) {
    document.documentElement.setAttribute('data-pdf-ready', 'false');
}
function setPdfReady(state) {
    if (document.documentElement.hasAttribute('data-pdf-ready')) {
        document.documentElement.setAttribute('data-pdf-ready', state);
    }
}

function fetchBasicGet(url, fetchHandlerSettings) {
    let fetchAction = _ => fetch(url, defaultFetchOptions());
    return fetchAction()
        .fetchAuthRedirectChecker(fetchAction)
        .fetchResponseHandler(fetchHandlerSettings)
        .fetchBasicCatchHandle();
}

function fetchGetJson(url, settings, fetchHandlerSettings) {
    let fetchAction = _ => fetch(url, fetchUrlGetOptions(settings));
    return fetchAction()
        .fetchAuthRedirectChecker(fetchAction)
        .fetchJsonResponseHandler(fetchHandlerSettings);
}

function fetchBasicGetJson(url, settings, fetchHandlerSettings) {
    let fetchAction = _ => fetchGetJson(url, settings, fetchHandlerSettings);
    return fetchAction()
        .fetchAuthRedirectChecker(fetchAction)
        .fetchBasicCatchHandle();
}

function fetchUrlGet(url, settings) {
    let params = settings && settings.urlParam
        ? '?' + settings.urlParam
        : settings && settings.data
            ? '?' + new URLSearchParams(settings.data).toString()
            : '';
    let fetchAction = _ => fetch(url + params, fetchUrlGetOptions(settings));
    return fetchAction()
        .fetchAuthRedirectChecker(fetchAction);
}

function fetchUrlPost(url, settings) {
    let fetchAction = _ => fetch(url, fetchUrlPostOptions(settings));
    return fetchAction()
        .fetchAuthRedirectChecker(fetchAction);
}

function fetchUrlPostText(url, settings, fetchHandlerSettings) {
    let fetchAction = _ => fetch(url, fetchUrlPostOptions(settings));
    return fetchAction()
        .fetchAuthRedirectChecker(fetchAction)
        .fetchTextResponseHandler(fetchHandlerSettings);
}

function fetchJsonPost(url, settings) {
    let fetchAction = _ => fetch(url, fetchJsonPostOptions(settings));
    return fetchAction()
        .fetchAuthRedirectChecker(fetchAction);
}
function fetchJsonPostJson(url, settings) {
    let fetchAction = _ => fetch(url, fetchJsonPostOptions(settings));
    return fetchAction()
        .fetchAuthRedirectChecker(fetchAction)
        .fetchJsonResponseHandler();
}

function fetchUrlGetJson(url, settings, fetchHandlerSettings) {
    return fetchUrlGet(url, settings)
        .fetchJsonResponseHandler(fetchHandlerSettings);
}

function fetchBasicUrlGet(url, settings, fetchHandlerSettings) {
    return fetchUrlGet(url, settings)
        .fetchResponseHandler(fetchHandlerSettings)
        .fetchBasicCatchHandle();
}

function fetchBasicUrlGetJson(url, settings, fetchHandlerSettings) {
    return fetchUrlGet(url, settings)
        .fetchJsonResponseHandler(fetchHandlerSettings)
        .fetchBasicCatchHandle();
}

function fetchBasicUrlGetText(url, settings, fetchHandlerSettings) {
    return fetchUrlGet(url, settings)
        .fetchTextResponseHandler(fetchHandlerSettings)
        .fetchBasicCatchHandle();
}

function fetchBasicUrlPost(url, settings, fetchHandlerSettings) {
    return fetchUrlPost(url, settings)
        .fetchResponseHandler(fetchHandlerSettings)
        .fetchBasicCatchHandle();
}

function fetchBasicUrlPostJson(url, settings, fetchHandlerSettings) {
    return fetchUrlPost(url, settings)
        .fetchJsonResponseHandler(fetchHandlerSettings)
        .fetchBasicCatchHandle();
}

function fetchBasicUrlPostText(url, settings, fetchHandlerSettings) {
    return fetchUrlPost(url, settings)
        .fetchTextResponseHandler(fetchHandlerSettings)
        .fetchBasicCatchHandle();
}

function fetchBasicJsonPost(url, settings, fetchHandlerSettings) {
    return fetchJsonPost(url, settings)
        .fetchResponseHandler(fetchHandlerSettings)
        .fetchBasicCatchHandle();
}

function fetchBasicJsonPostText(url, settings, fetchHandlerSettings) {
    return fetchJsonPost(url, settings)
        .fetchTextResponseHandler(fetchHandlerSettings)
        .fetchBasicCatchHandle();
}

function fetchBasicJsonPostJson(url, settings, fetchHandlerSettings) {
    return fetchJsonPost(url, settings)
        .fetchJsonResponseHandler(fetchHandlerSettings)
        .fetchBasicCatchHandle();
}

function defaultFetchOptions() {
    let headers = new Headers();
    headers.append('Accept', 'application/json');
    let fullAccessId = $('.full-access-button.full-access-button-in-progress').data('full-access-id');
    if (fullAccessId) {
        headers.append('Full-Access-Id', fullAccessId);
    }
    return { headers };
}

function fetchJsonPostOptions(settings) {
    let options = defaultFetchOptions();
    options.method = 'POST';
    options.headers.append('Content-Type', 'application/json');
    options.body = settings && settings.data ? JSON.stringify(settings.data) : null;
    options.signal = settings ? settings.signal : null;
    return options;
}

function fetchUrlGetOptions(settings) {
    let options = defaultFetchOptions();
    options.method = 'GET';
    options.signal = settings ? settings.signal : null;
    if (settings && settings.headers) {
        Object.keys(settings.headers).forEach(key => {
            options.headers.append(key, encodeURIComponent(settings.headers[key]));
        });
    }
    return options;
}

function fetchUrlPostOptions(settings) {
    let options = defaultFetchOptions();
    options.headers.append('Content-Type', 'application/x-www-form-urlencoded; charset=UTF-8');
    options.method = 'POST';
    options.body = settings && settings.data ? new URLSearchParams(settings.data).toString() : null;
    options.signal = settings ? settings.signal : null;
    if (settings && settings.headers) {
        Object.keys(settings.headers).forEach(key => {
            options.headers.append(key, encodeURIComponent(settings.headers[key]));
        });
    }
    return options;
}

function initialFetchHandlerSettings(settings) {
    settings = settings || {};
    if (settings.useBlock !== false) {
        settings.useBlock = true;
    }
    return settings;
}

async function blockPromise(promise, blockSelector) {
    if (blockSelector) {
        $(blockSelector).block();
    } else {
        $('#bodyDiv').block();
    }
    try {
        return await promise;
    }
    finally {
        if (blockSelector) {
            $(blockSelector).unblock();
        } else {
            $('#bodyDiv').unblock();
        }
    }
}

Promise.prototype.fetchBasicCatchHandle = function () {
    return this
        .catch(reason => {
            let errorCode = reason.response && reason.response.headers
                ? reason.response.headers.get('ErrorCode')
                : null;
            if (errorCode && GlobalData.ErrorLocales && GlobalData.ErrorLocales[errorCode]
            ) {
                let errorText = GlobalData.ErrorLocales[errorCode];
                let errorCustomData = reason.response.headers.get('ErrorCustomData');
                try {
                    if (errorCustomData) {
                        errorCustomData = JSON.parse(errorCustomData);
                    }
                    if (errorCustomData && Object.keys(errorCustomData)) {
                        Object.keys(errorCustomData).forEach(key => {
                            errorText = errorText.replaceAll(`{${key}}`, errorCustomData[key]);
                        });
                    }
                } catch { }
                bootbox.alert({
                    title: `დაფიქსირდა შეცდომა [${errorCode}]`,
                    message: errorText
                });
            } else if (!reason || !reason.aborted) {
                bootbox.alert(reason && reason.message ? reason.message : reason || "დაფიქსირდა შეცდომა.");
            }
            return Promise.reject(reason);
        });
};

Promise.prototype.fetchResponseHandler = function (settings) {
    settings = initialFetchHandlerSettings(settings);
    let resultPromise = this
        .catch(error => {
            if (error && error.name === "AbortError") {
                return Promise.reject({
                    aborted: true,
                    message: "Request aborted.",
                    response: error
                });
            } else {
                return Promise.reject({
                    message: "Request failed.",
                    response: error
                });
            }
        }).then(response => {
            if (response.ok) {
                return Promise.resolve(response);
            } else if (response.status === 401) {
                location.reload();
            } else if (response.status === 500) {
                return response
                    .text()
                    .catch(resp => {
                        return Promise.reject({
                            message: `Request failed. Can not read message. Status ${response.status} ${response.statusText}.`,
                            status: response.status,
                            response: resp
                        });
                    })
                    .then(text => {
                        return Promise.reject({
                            message: text,
                            response: response
                        });
                    });
            } else {
                return Promise.reject({
                    message: `Request failed. Status ${response.status} ${response.statusText}.`,
                    status: response.status,
                    response: response
                });
            }
        });

    return settings.useBlock
        ? blockPromise(resultPromise, settings.blockSelector)
        : resultPromise;
}

Promise.prototype.fetchTextResponseHandler = function (settings) {
    settings = initialFetchHandlerSettings(settings);
    var resultPromise = this.fetchResponseHandler(settings)
        .then(response => {
            return response
                .text()
                .catch(resp => {
                    return Promise.reject({
                        message: "Can not convert to Text.",
                        status: response.status,
                        isTextCatch: true,
                        response: resp
                    });
                });
        });
    return settings.useBlock
        ? blockPromise(resultPromise, settings.blockSelector)
        : resultPromise;
}

Promise.prototype.fetchJsonResponseHandler = function (settings) {
    settings = initialFetchHandlerSettings(settings);
    var resultPromise = this.fetchResponseHandler(settings)
        .then(response => {
            return response
                .json()
                .catch(resp => {
                    return Promise.reject({
                        message: "Can not convert to JSON.",
                        status: response.status,
                        isJsonCatch: true,
                        response: resp
                    });
                });
        });
    return settings.useBlock
        ? blockPromise(resultPromise, settings.blockSelector)
        : resultPromise;
}

Promise.prototype.fetchAuthRedirectChecker = function (fetchAction) {
    var _this = this;
    return new Promise(function (resolve, reject) {
        _this.then(function (response) {
            if (
                response
                && response.url
                && /^https?:\/\/[^/]+\/signIn/.test(response.url)
            ) {
                if (location.pathname == '/signIn') {
                    reject({ aborted: true });
                    return;
                }
                let match = /^(https?:\/\/[^/]+)\/signIn/.exec(response.url);
                let returnUrl =
                    match[1] == location.origin
                        ? location.pathname + location.search + location.hash
                        : '';
                let search = returnUrl ? `?returnUrl=${encodeURI(returnUrl)}` : '';
                authFrame(search)
                    .then(() => fetchAction().then(resolve))
                    .catch(reject);
            } else {
                resolve(response);
            }
        }).catch(reject);
    });
};

let siEvents = (function () {
    let events = {};
    return {
        add: function (eventName, handler) {
            if (!events[eventName]) {
                events[eventName] = [];
            }
            events[eventName].push(handler);
        },
        remove: function (eventName, handler) {
            if (events[eventName]) {
                events[eventName] = events[eventName].filter(h => h !== handler);
            }
        },
        trigger: async function (eventName, data) {
            if (events[eventName]) {
                for (let handler of events[eventName]) {
                    await handler(data);
                }
            }
        }
    };
})();

let authFrame = function () {
    let $dialog = null;
    let responsePromise = {
        result: null,
        resolves: [],
        rejects: []
    };
    function close() {
        if ($dialog) {
            $dialog.modal('hide');
            $dialog = null;
        }
        responsePromise.result = null;
        responsePromise.resolves = [];
        responsePromise.rejects = [];
    }
    window.addEventListener("message", function (event) {
        if (event.origin === window.location.origin && event.data && event.data.action === "signInSuccess") {
            if (event.data.personCode > 0
                && window.UserId > 0
                && window.UserId !== event.data.personCode
            ) {
                if (responsePromise.rejects.length > 0) {
                    for (let i = 0; i < responsePromise.rejects.length; i++) {
                        responsePromise.rejects[i]({ aborted: true });
                    }
                }
            } else if (responsePromise.resolves.length > 0) {
                for (let i = 0; i < responsePromise.resolves.length; i++) {
                    responsePromise.resolves[i]();
                }
            }
            close();
        }
    });
    return async function showAuthFrame(search) {
        if (responsePromise.result) {
            return responsePromise.result;
        }
        close();
        $dialog = bootbox.dialog({
            title: "ავტორიზაცია",
            message: `<iframe src="/signIn${search}" style="width: 100%; height: 500px; border: none;"></iframe>`,
        });
        $dialog.on('hidden.bs.modal', function () {
            if (responsePromise.rejects.length > 0) {
                for (let i = 0; i < responsePromise.rejects.length; i++) {
                    responsePromise.rejects[i]({ aborted: true });
                }
            }
        });
        responsePromise.result = new Promise(function (resolve, reject) {
            responsePromise.resolves.push(resolve);
            responsePromise.rejects.push(reject);
        });
        return responsePromise.result;
    };
}();

window.onload = async function () {
    let queryString = new URLSearchParams(location.search);
    window.IdentifyName = queryString.get('id');
    window.originalPath = queryString.get('originalPath');
    try {
        let parametersResponse = await fetchBasicGetJson('/ElForm/ElFormParameters' + (window.IsPdfRender ? '?forPdf=true' : ''));
        if (parametersResponse && parametersResponse.hasError) {
            bootbox.alert(`[${parametersResponse.error}] ${parametersResponse.message}`);
        }
        let elformDataResponse = await fetchBasicGetJson('/ElForm/GetElFormData');
        if (elformDataResponse && elformDataResponse.hasError) {
            bootbox.alert(`[${elformDataResponse.error}] ${elformDataResponse.message}`);
        }
        let userContainersIdsForFirstLoad = [...document.querySelectorAll('[user-container-button')]
            .map(b => [...document.querySelectorAll(`.${b.getAttribute('user-container-button')}:not([user-container-guid]) [id].no-save.initial-field`)])
            .reduce((t, c) => [...t, ...c], [])
            .map(e => e.id);

        const getFieldsParams = new URLSearchParams();
        userContainersIdsForFirstLoad.forEach(id => getFieldsParams.append('userContainersSufixes', id));

        let fieldsResponse = userContainersIdsForFirstLoad.length > 0
            ? await fetchBasicUrlGetJson(
                '/ElForm/GetSavedUserContainerFields',
                { urlParam: getFieldsParams }
            )
            : await fetchBasicGetJson('/ElForm/GetSavedFields');
        if (fieldsResponse && fieldsResponse.hasError) {
            bootbox.alert(`[${fieldsResponse.error}] ${fieldsResponse.message}`);
        }
        let parameters = parametersResponse && parametersResponse.hasError ? null : parametersResponse.data;
        let elformData = elformDataResponse && elformDataResponse.hasError ? null : elformDataResponse.data;
        let fields = fieldsResponse && fieldsResponse.hasError ? null : fieldsResponse.data;

        $('.working-user').text(`[${parameters.cui}] ${parameters.DocUserName || ''}`);
        if (elformData.OwnerUser > 0 && parameters.cui != elformData.OwnerUser) {
            $('.elform-creator').text(`ფორმა შექმნა: [${elformData.OwnerUser}]`); // TODO: get owners name
        }

        window.Place = parameters.Place;
        window.FormName = parameters.formname || '';
        window.FormNameFull = !parameters.formname ? "" : parameters.formname.replace("\\", "\\\\");
        window.LogId = parameters.logId || '0';
        window.Elements = fields;
        window.RequestElements = parameters;
        ['signNumerationNumber', 'signYear', 'signDoctor', 'signDate'].forEach(function (key) {
            let value = queryString.get(key);
            if (value !== null) {
                RequestElements[key] = value;
            }
        });
        window.UploadedImages = null; // {@Html.Raw(ViewBag.UploadedImagesList)};
        window.UserId = parameters.cui;
        if (!window.UserId) {
            throw new Error('User not found.');
        }
        window.UseCurrentUserForEPrescription = false; //@(ConfigurationManager.AppSettings["UseCurrentUserForEPrescription"] == "true" ? "true" : "false");
        window.ownerUser = elformData.OwnerUser;
        window.DocUser = parameters.DocUser;
        window.DocUserName = parameters.DocUserName || '';
        window.HistoryCode = parameters.HisCode;
        window.DiaN = parameters.DiaN;
        window.DocPId = parameters.DoctorPId;
        window.FocusElement = parameters.FocusElement;
        window.ConfirmStatus = elformData.ConfirmStatus;
        window.IsNewID = false; // @Html.Raw((ViewBag.IsNewId ?? false).ToString().ToLower());
        window.gnscPassword = parameters.GnscPassword || '';
        window.Trusted = parameters.trusted ? +parameters.trusted : 0;
        window.trdoc = parameters.trdoc || null;
        window.LoadAndPrint = $('.no-auto-print').length == 0 && (window.originalPath || parameters.LoadAndPrint || location.search.includes("LoadAndPrint=true"));
        window.NoActualPrint = parameters.NoActualPrint == "true";
        window.ShowTags = parameters.showtags || '';
        window.mmd497 = parameters.mmd497 || '';
        window.receptid = parameters.receptid;
        window.hospitalid = parameters.hospitalid;
        window.DisablePrintForNotConfirmed = null; //@(disablePrintForNotConfirmed.ToString().ToLower());
        window.nosave = parameters.nosave;
        window.showOnlyPrintButton = false; // @((ConfigurationManager.AppSettings["ShowOnlyPrintButton"] == "true").ToString().ToLower());
        window.AccessFrameOrigin = null; // "@ConfigurationManager.AppSettings["AccessFrameOrigin"]";
        window.DateTimeRanges = {
            DateFrom: !parameters.DF ? '' : parameters.DF.trim(),
            TimeFrom: !parameters.TF ? '' : parameters.TF.trim(),
            DateTill: !parameters.DT ? '' : parameters.DT.trim(),
            TimeTill: !parameters.TT ? '' : parameters.TT.trim()
        };
        window.allowPrint = true; // @((ConfigurationManager.AppSettings["PrintByPermission"] != "true" || Request["AllowPrint"] == "1").ToString().ToLower());
        window.noPrint = parameters.NoPrint == '1';
        window.ActionCommandUrl = parameters.ActionCommandUrl;
        window.baseUrl = parameters.baseUrl;
        window.BlockSaveOnConfirm = ""; // "@(ViewBag.PreventSaveBlockAfterConfirm != true ? ConfigurationManager.AppSettings["BlockSaveOnConfirm"] : "")";
        window.BlockPrescription = parameters.BlockPrescription == '1';
        window.EhrSent = parameters.EhrSent == '1';
        window.HasResearchRequest = null; // @ViewBag.HasResearchRequest;
        window.ResearchCode = elformData.ResearchCode || 0;
        window.elRecMapProblemToEmail = null; // @Html.Raw(Json.Encode(ConfigurationManager.AppSettings["ElRecMapProblemToEmail"] ?? ""));
        window.hbr = parameters.hbr || null;
        window.LastLogId = await fetchBasicUrlGetJson('/ElForm/GetLastLogId')
            .then(resp => resp && !resp.hasError ? resp.data : 0);
        window.AdminCodes = null; // @Json.Encode(ViewBag.AdminCodes);

        window.dataPreviewData = null; // @Html.Raw(Json.Encode(ViewBag.DataPreviewData));
        window.sourceComment = null; // @Html.Raw(Json.Encode(ViewBag.SourceComment));
        window.SetResearchCompleteOnConfirm = null; // @(ConfigurationManager.AppSettings["SetResearchCompleteOnConfirm"] == "true" ? "true" : "false");

        window.FormNoSave = parameters.FormNoSave == 'true';
        window.SignPad = parameters.signPad == '1';
        await siEvents.trigger('parameters_loaded');
        await oldOnLoad();
        jqOnLoad();
    } catch (ex) {
        $('#bodyDiv').hide();
        $('#bodyLoadingDiv').hide();
        $('#bodyLoadFailDiv').show();
        console.error(ex);
        setPdfReady('error');
    }
}
async function oldOnLoad() {
    window.LoadAsReadOnly = false;
    window.DisableEhrFields = ConfirmStatus === 1 && EhrSent && $("[moh-ehr], [moh-ehr-episode]").length > 0 && $("[moh-ehr-type=LabTest]").length === 0;

    $(document.body).contextmenu(function (event) {
        if (!bodyContextMenuResult()) {
            OpenMenu(event);
        }
    });
    //window.oncontextmenu = OpenMenu;

    await afterLoad();
};

$(document).on("form_confirmed", function () {
    $(".si-not-confirmed-text").hide();
});

function IsSaveBlocked() {
    return (ownerUser > 0 && UserId != ownerUser && Trusted < 2) || (!nosave || nosave != "0");
}

function jqOnLoad() {
    if (IsSaveBlocked()) {
        $(".si-button-save").hide();
    } else {
        $(".si-button-save").on("click", function () {
            if (IsSaveBlocked()) {
                alert("არ გაქვთ დამახსოვრების უფლება");
            } else {
                Save_Click();
            }
        });
    }
    $(".si-button-menu").on("click", function () {
        OpenMenu();
    });
    $(".si-button-refresh").on("click", function () {
        var url = location.origin + location.pathname + location.search;
        if (url.includes("LoadAndPrint=true")) {
            url = url.replace("&LoadAndPrint=true", "");
        }
        if (window.originalPath) {
            url = window.originalPath;
        }
        location.href != url ? location.assign(url) : location.reload();
    });
    $(".si-button-print").on("click", function () {
        print();
    });
    $(".si-button-clearconfirm").on("click", function () {
        if (confirm("ნამდვილად გსურთ დასტურის მოხსნა?")) {
            $.ajax({
                type: "post",
                url: getUrl("SI/ClearConfirm"),
                data: {
                    place: Place,
                    identifyName: IdentifyName,
                    userId: UserId
                },
                success: function (resp) {
                    if (resp == "1") {
                        alert("დასტური მოიხსნა წარმატებით");
                        window.close();
                    } else {
                        alert("დასტურის მოხსნა ვერ მოხერხდა");
                    }
                }
            });
        }
    });

    if ($(".form-version").length > 0) {
        $(".si-button-form-versions").on("click", function () {
            $.ajax({
                type: "post",
                url: getUrl("SI/GetAllVersion"),
                data: {
                    identifyName: IdentifyName,
                    fieldId: $(".form-version").attr("id")
                },
                success: function (resp) {
                    var baseIdentifyName = IdentifyName.match(/^(.+?)(\.v\d+)?$/)[1];
                    var selectOptionsHtml = "<option>&nbsp;</option>";
                    if (IdentifyName !== baseIdentifyName) {
                        selectOptionsHtml += '<option value="' + baseIdentifyName + '">V</option>';
                    }
                    var maxNumber = 0;
                    for (var i = 0; i < resp.length; i++) {
                        var item = resp[i];
                        if (item.Number > maxNumber) {
                            maxNumber = item.Number;
                        }
                        if (IdentifyName !== item.IdentifyName) {
                            selectOptionsHtml += '<option value="' + item.IdentifyName + '">V' + item.Number + ' - ' + item.FieldValue + '</option>';
                        }
                    }
                    var $dialog = bootbox.dialog({
                        message: '<button type="button" class="btn btn-success si-form-version-new">ახალი ვერსიის დამატება</button>'
                            + '<select class="si-form-version-select" style="margin-left: 10px;">' + selectOptionsHtml + '</select>',
                        buttons: {
                            cancel: {
                                label: "გაუქმება"
                            }
                        }
                    });
                    $dialog.on("shown.bs.modal", function () {
                        $dialog.find(".si-form-version-new").on("click", function () {
                            var newId = IdentifyName.match(/^(.+?)(\.v\d+)?$/)[1] + ".v" + (maxNumber + 1);;
                            $.ajax({
                                type: "post",
                                url: getUrl("SI/AddNewVersion"),
                                data: {
                                    id: newId,
                                    formName: FormName
                                },
                                success: function () {
                                    IdentifyName = newId;
                                    Save_Click(function () {
                                        location.assign(location.href.replace(/\?id=([^&]+)/, "?id=" + IdentifyName).replace(/\&id=([^&]+)/, "&id=" + IdentifyName));
                                    });
                                }
                            });
                        });
                        $dialog.find(".si-form-version-select").on("change", function () {
                            var value = $dialog.find(".si-form-version-select").val();
                            location.assign(location.href.replace(/\?id=([^&]+)/, "?id=" + value).replace(/\&id=([^&]+)/, "&id=" + value));
                        });
                    });
                }
            });
        });
    } else {
        $(".si-button-form-versions").hide();
    }
}

function initializeTextarea(element) {
    var $element = $(element);
    if ($element.hasClass("textarea-initialized")) {
        $element.trigger("autoresize");
        return;
    }
    $element.addClass("textarea-initialized");
    if ($element.hasClass("textarea-auto-resize") || $element.is("[autoresize]")) {
        $element.on("autoresize", function () {
            fitToContent(this);
        });
        if (typeof (element.onkeypress) == "function") {
            element.okp = element.onkeypress;
        }
        element.onkeypress = function () { if (this.okp) { this.okp(); } fitToContent(this); };
        $(element).on('input', function () { if (this.okp) { this.okp(); } fitToContent(this); });
        element.onkeypress();
    }
    if (typeof (element.onkeyup) == "function") {
        element.oku = element.onkeyup;
    }
    element.onkeyup = function () {
        /*var symbols = ["'", '"', "<", ">"];
        for (var s = 0; s < symbols.length; s++) {
            if ($(this).val().indexOf(symbols[s]) > -1) {
                alert("თქვენ იყენებთ სპეციფიურ სიმბოლო(ებ)ს, გთხოვთ გამოიყენოთ რედაქტორი.");
                break;
            }
        }*/
        if (this.oku) {
            this.oku();
        }
        if (this.onkeypress != undefined) {
            this.onkeypress();
        }
    };
    if ($element.is("[use-inline-editor]") || $element.is(".use-inline-editor")) {
        if (!element.id.endsWith('_')) {
            CKEDITOR.inline(element.id);
        }
    } else {
        initTextareaModalEditor(element);
    }
}

function initTextareaModalEditor(element) {
    element.onfocus = function () {
        CloseMenuDivs();

        var div = document.createElement("div");
        div.id = "FunctionsDiv";
        div.textarea = this;
        this.textarea = this;

        /*var objs = [
            { title: "bold", img: "images/bold.gif", openTag: "[b]", closeTag: "[/b]" },
            { title: "italic", img: "images/italic.gif", openTag: "[i]", closeTag: "[/i]" },
            { title: "underline", img: "images/underline.gif", openTag: "[u]", closeTag: "[/u]" },
            { title: "sup", img: "images/sup.gif", openTag: "[sup]", closeTag: "[/sup]" },
            { title: "sub", img: "images/sub.gif", openTag: "[sub]", closeTag: "[/sub]" }
        ];
        for (var i = 0; i < objs.length; i++) {
            var img = document.createElement("img");
            img.src = objs[i].img;
            img.alt = objs[i].title;
            img.title = objs[i].title;
            img.openTag = objs[i].openTag;
            img.closeTag = objs[i].closeTag;
            img.onclick = function () {
                wrap_selection(this.parentNode.textarea, this.openTag, this.closeTag, 0, 0);
            };
            div.appendChild(img);
        }*/

        var textareaDialog = function () {
            if (TextareaWithoutEditor) {
                return;
            }
            var ta = this.textarea;
            var value = getText(ta);
            //var value = $(ta).val();
            var url = getUrl("DialogTextarea.html?time=" + new Date().getTime());

            var userAgent = navigator.userAgent.toLowerCase();
            var isFirefox = userAgent.indexOf('firefox') > -1;

            var modalSuccessCallback = function (value) {
                setText(ta, value);
                modalTimeout = new Date().getTime();
            };

            if (isFirefox) {
                load.block();
                setTimeout(
                    function () {
                        ShowModal.call(ta, url, value, modalSuccessCallback);
                        load.unblock();
                    },
                    Math.max(0, 3500 - new Date().getTime() + modalTimeout)
                );
            } else {
                ShowModal.call(ta, url, value, modalSuccessCallback);
            }
        };

        if (!this.readOnly) {
            var img = document.createElement("img");
            img.src = getUrl("images/ZoomIn.jpg");
            img.title = "Zoom";
            img.alt = "Zoom";
            img.width = 20;
            img.height = 20;
            img.onclick = textareaDialog;
            img.textarea = this;
            this.zoomDiv = div;
            this.removeDiv = function (div) {
                try {
                    div.parentNode.removeChild(div);
                } catch (ex) { }
            };
            this.onblur = function () {
                var div = this.zoomDiv;
                this.zoomDiv = null;
                setTimeout(this.removeDiv, 100, div);
            };
            if (!$(this).is("[disable-dialog-editor]")) {
                this.ondblclick = textareaDialog;
            }

            div.appendChild(img);
        }

        cord = $(this).position();
        div.style.position = "absolute";
        div.style.left = cord.left + "px";
        document.body.appendChild(div);
        div.style.top = (cord.top - $(div).height()) + "px";
    };
}

function loadParameters() {
    var getParameterValue = function (name) {
        var match = new RegExp('(?:\\?|&)' + name + '=([^&]+)').exec(location.search);
        return match ? match[1] : null;
    };
    window.EmailSend = getParameterValue('emailSend') === '1';
    window.LoadAndEmailSend = getParameterValue('LoadAndEmailSend') === '1';
}

async function afterLoad() {
    try {
        $(document).trigger("before-elform-load");
        loadParameters();
        var onFieldChange = function () {
            isAnyChange = true;
            window.parent.postMessage({
                Action: "FormFieldChanged",
                FormFieldChanged: true
            }, "*");
        };
        CKEDITOR.on('instanceReady', function (event) {
            event.editor.on('change', onFieldChange);
        });
        // remove '=' from ids
        var inputs = document.getElementsByTagName("input");
        var textareas = document.getElementsByTagName("textarea");
        for (var i = 0; i < inputs.length; i++)
            if (inputs[i].id != undefined && inputs[i].id.charAt(0) == "=")
                inputs[i].id = inputs[i].id.substr(1);
        for (var i = 0; i < textareas.length; i++)
            if (textareas[i].id != undefined && textareas[i].id.charAt(0) == "=")
                textareas[i].id = textareas[i].id.substr(1);

        // Block F5 button
        document.body.onkeydown = function (e) {
            var keyCode = (window.event) ? event.keyCode : e.keyCode;
            if (navigator.appVersion.indexOf("MSIE") != -1) {
                if (keyCode == 116) {
                    event.keyCode = 0;
                    event.returnValue = false;
                    return false;
                }
            } else {
                if (keyCode == 116) {
                    return false;
                }
            }
        }

        if (!LastLogId) {
            // load default template
            var loadDefault = async function () {
                let resp = await fetchBasicJsonPostJson('/ElForm/GetTemplate', {
                    data: { id: 0, formName: FormName, templateName: "defaultuser" }
                });
                if (resp && resp.hasError === false) {
                    if (resp.data.length == 0) {
                        await getTemplate(0, "default", -1);
                    } else {
                        loadTemplate(resp.data);
                    }
                }
            }
            if (RequestElements && RequestElements['kod_for_data']) {
                let resp = await fetchBasicJsonPostJson('/ElForm/GetTemplate', {
                    data: {
                        id: 0,
                        formName: FormName,
                        templateName: 'all.' + RequestElements['kod_for_data'],
                    }
                });
                if (resp && resp.hasError === false) {
                    if (resp.data.length == 0) {
                        await loadDefault();
                    } else {
                        loadTemplate(resp.data);
                    }
                }
            } else {
                await loadDefault();
            }
        }

        initializeStaticRepeatable();
        SetFormDataCollect();
        RepeatableOnLoad();

        // load values from database
        var Element;
        for (var i in Elements) {
            Element = getId(i);
            if (Element) {
                if (
                    ($(Element).hasClass("no-load") && RequestElements[i])
                    || (
                        $(Element).hasClass("no-load-befor-confirm")
                        && ConfirmStatus == 0
                        && RequestElements[i]
                    )
                ) {
                    continue;
                } else if (!$(Element).hasClass("no-save")) {
                    setText(Element, GeoTimes_To_Unicode(Elements[i].HtmlDecode()), true);
                    if (Element.onkeyup) {
                        Element.onkeyup();
                    }
                    if (Element.onchange) {
                        Element.onchange();
                    }
                    $(Element).trigger("keyup").trigger("change");
                }
            }
        }
        $(document).trigger("custom-field-load", Elements);
        // load requested values
        for (var i in RequestElements) {
            var elementRef = $('[parameter-name="' + i + '"], [id="' + i + '"]');
            for (var j = 0; j < elementRef.length; j++) {
                Element = elementRef[j];//getId(i);
                if (Element && $.trim(getText(Element)) == "") {
                    var value = GeoTimes_To_Unicode(RequestElements[i].HtmlDecode());
                    var lineIndex = value.indexOf("|");
                    if (lineIndex > -1 && lineIndex < 2) {
                        $(Element).addClass("no-save");
                        if (lineIndex == 0) value = value.substr(1);
                        else value = value[0] + value.substr(2);
                    }
                    if (value[0] == "$") {
                        setText(Element, GeoTimes_To_Unicode(RequestElements[value.substr(1)].HtmlDecode()));
                    } else {
                        setText(Element, value);
                    }
                    Element.disableTemplate = true;
                    $(Element).addClass('skip-template');
                    if (Element.onchange) {
                        Element.onchange();
                    }
                    if (Element.onkeyup) {
                        Element.onkeyup();
                    }
                    $(Element).trigger("change").trigger("keyup");
                }
            }
        }

        // load local storage value
        if (typeof (getFormStorageFieldLastValue) !== "undefined") {
            var customFuncs = $('[localstorage-field-lastvalue]')
                .toArray()
                .map(function (e) {
                    return $(e).attr('localstorage-field-lastvalue');
                }).filter(function (func) {
                    return func;
                });
            var customFuncMap = {};
            for (var i = 0; i < customFuncs.length; i++) {
                var customFunc = customFuncs[i];
                if (customFuncMap[customFunc]) {
                    continue;
                }
                var ev = eval(customFunc);
                if (ev && typeof (ev) == typeof (function () { })) {
                    customFuncMap[customFunc] = ev();
                }
            }
            var fillFields = function (customFunc) {
                var name = (customFunc ? customFuncMap[customFunc] : null) || null;
                if (customFunc && !name) {
                    return;
                }
                var formStorageFields = getFormStorageFieldLastValue(name);
                if (!formStorageFields) {
                    return;
                }
                var ids = Object.keys(formStorageFields);
                for (var i = 0; i < ids.length; i++) {
                    var id = ids[i];
                    var value = formStorageFields[id];
                    if (!value) {
                        continue;
                    }
                    var $field = $('[id="' + id + '"][localstorage-field-lastvalue]')
                        .filter(function () {
                            return (!customFunc && !$(this).attr('localstorage-field-lastvalue'))
                                || (customFunc && $(this).attr('localstorage-field-lastvalue') === customFunc);
                        });
                    if ($field && $field.length > 0 && !getText($field[0])) {
                        setText($field[0], value);
                        if ($field.is(':radio')) {
                            if ($field.is(':radio:checked')) {
                                $field.trigger('click');
                            }
                        } else {
                            $field.trigger('change');
                        }
                    }
                }
            };
            fillFields();
            var customNames = $('[id][localstorage-field-lastvalue]')
                .toArray()
                .map(function (e) {
                    return $(e).attr('localstorage-field-lastvalue');
                }).filter(function (customFunc) {
                    return customFunc && customFuncMap[customFunc];
                });
            for (var i = 0; i < customNames.length; i++) {
                var customName = customNames[i];
                fillFields(customName);
            }
            var saveFields = function (customFunc) {
                var name = (customFunc ? customFuncMap[customFunc] : null) || null;
                if (customFunc && !name) {
                    return;
                }

                var formStorageFields = {};
                var fields = $('[localstorage-field-lastvalue]')
                    .filter(function () {
                        return (!customFunc && !$(this).attr('localstorage-field-lastvalue'))
                            || (customFunc && $(this).attr('localstorage-field-lastvalue') === customFunc);
                    }).toArray();
                for (var i = 0; i < fields.length; i++) {
                    var field = fields[i];
                    var id = $(field).attr('id');
                    var value = getText(field);
                    if (value) {
                        formStorageFields[id] = value;
                    }
                }
                setFormStorageFieldLastValue(formStorageFields, name);
            };
            $(document).on('elform_saved', function () {
                saveFields();
                var funcs = Object.keys(customFuncMap);
                for (var i = 0; i < funcs.length; i++) {
                    saveFields(funcs[i]);
                }
            });
        }

        InitDataPreview();
        InitMohClassifiers();
        InitializeNosolgoySelector();
        PersonSelector.initialize();
        initElFormDateTimePicker($(".elform-datetimepicker, .elform-datepicker, .elform-timepicker, .elform-yearpicker"));
        $("[" + Classifier.idAttrib + "]").each(function (i, e) {
            var val = getText(e);
            if (/^([^<]+)</.test(val)) {
                setText(e, val.substr(0, /^([^<]+)</.exec(val)[1].length));
            }
        });

        InitMohMedicament();

        // set textareas functions
        var textareas = document.getElementsByTagName("textarea");
        for (var i = 0; i < textareas.length; i++) {
            initializeTextarea(textareas[i]);
        }

        // set textboxes functions
        var inputs = document.getElementsByTagName("input");

        for (var i = 0; i < inputs.length; i++) {
            if (!inputs[i].readOnly && inputs[i].type.toLowerCase() == "text" && !$(inputs[i]).hasClass('skip-autofill')) {
                inputs[i].onclick = function () {
                    this.onkeydown();
                    GetAutoFillList({ place: Place, formName: FormName, fieldId: this.id });
                }
                inputs[i].onkeydown = function () {
                    CloseMenuDivs();
                }
            }
        }

        // KeyBoard
        //GeoKBD.map("MainForm");
        setKeyboard($("input, textarea"));

        try {
            // Focus
            if (typeof (FocusElement) == "string" && FocusElement.length > 0) {
                document.getElementById(FocusElement).focus();
            }

            // Fill elements with ids
            if (FillElementsWithIds) {
                var selector = [
                    'input', 'textarea', 'select', 'span'
                ].map(function (i) { return i + '[id]'; })
                    .join(', ');
                $(selector).each(function () {
                    setText(this, '[' + $(this).attr('id') + ']');
                });
            }
        } catch (e) { }

        ImagesInit();

        CheckedRadioButtons();

        if (window.LoadAndPrint) {
            printForm(true);
        } else if (window.LoadAsReadOnly) {
            printForm(true, true);
        } else if (window.DisableEhrFields) {
            MakeEhrFieldsReadonly();
        } else { // Load links from parent window
            loadLinks(document.getElementById('SiLinks'));
        }

        // Classifier
        Classifier.init();

        // Signatures images
        if (ConfirmStatus == 0) {
            $("img[name=signature]").each(function () {
                var branchSufix = $(this).is(".use-branch") ? "_" + hbr : "";
                var usePlace = $(this).is(".use-place") ? Place + "/" : "";
                var doctorId = trdoc || UserId;
                this.src = getUrl("Images/Signatures/" + usePlace + doctorId + branchSufix + ".jpg");
            });
        }

        // Gnsc
        GnscPage = $("input[gnsc='GnscType']").length > 0;
        if (GnscPage && ConfirmStatus > 0) {
            $.ajax({
                url: getUrl("Gnsc/GetUser"),
                type: "post",
                data: {
                    identifyName: IdentifyName
                },
                success: function (resp) {
                    if (resp.success) {
                        $("input[gnsc='username']").val(resp.data.username);
                        gnscPassword = resp.data.password;
                    }
                }
            })
        }

        if (ConfirmStatus == 0) {
            if (typeof skipSIDataAutoLoad == "undefined" || !skipSIDataAutoLoad) {
                UpdateFieldsManagement();
            }
        } else {
            var recipeButtons = $("[btn-recipe]");
            //recipeButtons.css("display", "none");
            for (var i = 0; i < recipeButtons.length; i++) {
                var btn = $(recipeButtons[i]);
                var element = $("#" + btn.attr("btn-recipe"));
                if (getText(element[0]).match(/^[\d]{5}/) != null) {
                    element.attr("disabled", "disabled");
                }
            }
        }
        await loadFormNumerationNumber();

        if (ableToSave()) {
            var recipeButtons = $("[btn-recipe]");
            for (var i = 0; i < recipeButtons.length; i++) {
                var btn = recipeButtons[i];
                btn.onclick = function () {
                    var $this = $(this);
                    var processPrescription = function () {
                        var target = $("#" + $this.attr("btn-recipe"));
                        var totalQuantitySelector = $this.attr("total-quantity");
                        var totalQuantityElement = null;
                        if (totalQuantitySelector != null && totalQuantitySelector.length > 0) {
                            totalQuantityElement = $(totalQuantitySelector);
                            totalQuantityElement = totalQuantityElement.length > 0 ? totalQuantityElement : null;
                        }
                        var recipeDateId = $this.attr("recipe-date");
                        var recipeDateElement = recipeDateId ? $('[id="' + recipeDateId + '"]')[0] : null;
                        window.latestElRec = new ElRec({
                            target: target[0],
                            totalQuantity: totalQuantityElement,
                            recipeDateElement: recipeDateElement
                        });
                    }
                    var beforeClick = $this.attr("before-click");
                    if (beforeClick) {
                        eval(beforeClick)(this, processPrescription);
                    } else {
                        processPrescription();
                    }
                };
            }

            $('.btn-recipe:not([btn-recipe])').on('click', function (event) {
                var processPrescription = function () {
                    window.latestElRec = new ElRec({
                        target: null,
                        totalQuantity: null,
                        recipeDateElement: null
                    });
                }
                var beforeClick = $(this).attr("before-click");
                if (beforeClick) {
                    eval(beforeClick)(this, processPrescription);
                } else {
                    processPrescription();
                }
            });
        }

        if (typeof (IdentifyName) != 'undefined' && $("[btn-eprescription]").length > 0) {
            $.ajax({
                url: getUrl("SI/GetIdentifyId"),
                type: "post",
                data: {
                    identifyName: IdentifyName
                },
                success: function (response) {
                    if (response.success === true) {
                        $("[btn-eprescription]").each(function (index, element) {
                            var preId = response.identifyId << 4;
                            var transactionId = preId + +$(element).attr("btn-eprescription-index");
                            $(element).attr("title", transactionId);
                            $(element).attr("alt", transactionId);
                        });
                    }
                }
            });
        }

        var $prescriptionData = $('span.prescription-data');
        if ($prescriptionData.length > 0) {
            $(document).on('prescriptions-update', async function () {
                var saveable = ableToSave();
                var prescriptionLevelData = {};
                let prescriptionDataArray = $prescriptionData.toArray();
                for (let i = 0; i < prescriptionDataArray.length; i++) {
                    const element = prescriptionDataArray[i];
                    var $element = $(element);
                    var prescriptionTemplate = $element.attr('prescription-template')
                        || '{Date} - {RecipeNumber}, {MedicamentName}, {DS}, (რაოდ. {TotalQuantity})\\n{Comment}';
                    var prescriptionLevel = getPrescriptionDataLevel($element);
                    var fromForms = $element.attr('from-forms');
                    var getPrescriptionHtml = function (item, template) {
                        var text = '';
                        if (saveable) {
                            text += '<span class="glyphicon glyphicon-remove si-prescription-remove no-print" item-id="' + item.Id + '"></span> ';
                        }
                        text += template
                            .replace(/\\n/g, '<br/>');
                        text = text.replace(/\{Date\}/g, item.Date);
                        text = text.replace(/\{PrescriptionUniqueID\}/g, item.PrescriptionUniqueID);
                        text = text.replace(/\{RecipeNumber\}/g, item.RecipeNumber);
                        text = text.replace(/\{MedicamentName\}/g, item.MedicamentName);
                        text = text.replace(/\{DS\}/g, item.DS);
                        text = text.replace(/\{TotalQuantity\}/g, item.TotalQuantity);
                        var comment = $('<div>').text(item.Comment || '').html().replace(/\r?\n/g, '<br/>');
                        text = text.replace(/\{Comment\}/g, function () { return comment; });
                        return text;
                    };
                    var filterData = function (data) {
                        if ($element.attr('from-date-param')) {
                            var fromDate = $element.attr('from-date-param');
                            var fromDateValue = RequestElements[fromDate];
                            if (fromDateValue) {
                                if (fromDateValue.length >= 10 && /^\d{2}\/\d{2}\/\d{4}/.test(fromDateValue)) {
                                    fromDateValue = fromDateValue.substring(0, 10).split('/').reverse().join('-')
                                        + fromDateValue.substring(10);
                                }
                                return data.filter(function (item) {
                                    return item.CreatedAt.substring(0, fromDateValue.length) >= fromDateValue;
                                });
                            }
                        }
                        return data;
                    };
                    var fillElement = $element.hasClass('only-recipenumbers')
                        ? (function (data) {
                            var prescriptionsHtml = filterData(data)
                                .map(function (item) { return item.RecipeNumber; })
                                .join(', ');
                            $element.html(prescriptionsHtml);
                        })
                        : (function (data) {
                            var prescriptionsHtml = filterData(data).map(function (item, index) {
                                var attributes = index === 0 ? ''
                                    : ' style="margin-top: 10px;"'
                                var text = '<li' + attributes + '>';
                                text += getPrescriptionHtml(item, prescriptionTemplate);

                                // if (saveable) {
                                //     text += '<span class="glyphicon glyphicon-remove si-prescription-remove no-print" item-id="' + item.Id + '"></span> ';
                                // }
                                // if (item.Date) {
                                //     text += item.Date + ' - ';
                                // }
                                // // if (item.PrescriptionUniqueID) {
                                // //     text += '[' + item.PrescriptionUniqueID + '] ';
                                // // }
                                // if (item.RecipeNumber) {
                                //     text += item.RecipeNumber + ', ';
                                // }
                                // if (item.MedicamentName) {
                                //     text += item.MedicamentName + ', ';
                                // }
                                // text += item.DS + ' (რაოდ. ' + item.TotalQuantity + ').';
                                text += '</li>';
                                return text;
                            }).join('');
                            if (prescriptionsHtml) {
                                prescriptionsHtml = '<ol>' + prescriptionsHtml + '</ol>';
                            }
                            $element.html(prescriptionsHtml);
                            $element.find('.si-prescription-remove').on('click', function () {
                                var $this = $(this);
                                var itemId = +$this.attr('item-id');
                                if (!isNaN(itemId) && itemId) {
                                    bootbox.dialog({
                                        message: '<div>' + $this.parent().text() + '</div><div><input class="form-control si-eprescription-remove-reason" /></div>',
                                        buttons: {
                                            confirm: {
                                                label: 'წაშლა',
                                                className: 'btn-danger',
                                                callback: function (event) {
                                                    var removeReason = $(event.delegateTarget).find('.si-eprescription-remove-reason').val();
                                                    if (removeReason) {
                                                        fetchBasicJsonPostJson('/MohEPrescription/DisableRecipe', {
                                                            data: {
                                                                itemId: itemId,
                                                                disableReason: removeReason
                                                            }
                                                        }).then(resp => {
                                                            if (resp) {
                                                                if (resp.hasError === false) {
                                                                    bootbox.hideAll();
                                                                    $(document).trigger('prescriptions-update');
                                                                } else {
                                                                    bootbox.alert(`დაფიქსირდა შეცდომა: [${resp.error}] ${resp.message}`);
                                                                }
                                                            }
                                                        });
                                                    }
                                                    return false;
                                                }
                                            },
                                            cancel: {
                                                label: 'დახურვა',
                                                className: 'btn-normal'
                                            }
                                        },
                                    });
                                }
                            });
                        });
                    if (prescriptionLevelData && prescriptionLevelData[prescriptionLevel]) {
                        fillElement(prescriptionLevelData[prescriptionLevel]);
                    } else {
                        let resp = await fetchBasicUrlGetJson('/MohEPrescription/GetPrescriptions', {
                            data: {
                                place: Place,
                                level: prescriptionLevel,
                                fromForms: fromForms || ''
                            }
                        });
                        if (resp && resp.hasError === false) {
                            prescriptionLevelData[prescriptionLevel] = resp.data;
                            fillElement(resp.data);
                        }
                    }
                }
            });
            $(document).trigger('prescriptions-update');
        }

        if (ableToSave()) {
            $("[btn-eprescription]").on("click", function (event) {
                var $this = $(this);
                var processPrescription = function () {
                    var target = $("#" + $this.attr("btn-eprescription"));
                    var index = +$this.attr("btn-eprescription-index");
                    var recipeDateId = $this.attr("recipe-date");
                    var recipeDateElement = recipeDateId ? $('[id="' + recipeDateId + '"]')[0] : null;
                    window.latestEPrescription = new EPrescription({
                        buttonElement: this,
                        target: target[0],
                        index: index,
                        recipeDateElement: recipeDateElement
                    });
                }
                var beforeClick = $this.attr("before-click");
                if (beforeClick) {
                    eval(beforeClick)(this, processPrescription);
                } else {
                    processPrescription();
                }
            });
            $(".btn-eprescription:not([btn-eprescription])").on("click", function (event) {
                var $this = $(this);
                var processPrescription = function () {
                    var index = +$this.attr("btn-eprescription-index");
                    window.latestEPrescription = new EPrescription({
                        buttonElement: this,
                        target: null,
                        index: index,
                        recipeDateElement: null
                    });
                }
                var beforeClick = $this.attr("before-click");
                if (beforeClick) {
                    eval(beforeClick)(this, processPrescription);
                } else {
                    processPrescription();
                }
            });
        }

        // if (typeof (DocPId) != "undefined" && DocPId.length == 11) {
        //     $.ajax({
        //         url: getUrl("ElRec/UpdateMohUserName"),
        //         type: "post",
        //         data: {
        //             doctorId: DocUser,
        //             username: DocPId
        //         },
        //         success: function (resp) {
        //             if (!resp.success) {
        //                 try {
        //                     console.log(resp.message);
        //                 } catch (ex) { }
        //             }
        //         }
        //     });
        // }

        var buttons = $('[print-tag]');
        for (var i = 0; i < buttons.length; i++) {
            setPrintTagOnclick(buttons[i]);
        }

        $("img[save]:not([src])").attr("src", getUrl("/break"));

        // Show Tags
        try {
            if (ShowTags.length > 0) {
                var showTagsNames = ShowTags.split(",");
                var $tags = $("[showtags]");
                for (var i = $tags.length - 1; i >= 0; i--) {
                    var tagNames = $($tags[i]).attr("showtags").split(",");
                    for (var j = 0; j < tagNames.length; j++) {
                        if (showTagsNames.indexOf(tagNames[j]) > -1) {
                            break;
                        } else if (j == tagNames.length - 1) {
                            $($tags[i]).remove();
                        }
                    }
                }
            }
        } catch (ex) { }

        if ($("[valid-form]").length > 0) {
            $("#topright").hide();
            $("#notSaved").hide();
            $(".si-form-header").hide();
            $(".printed-incorrectly-text").removeClass("print-if-not-empty").hide();
        }

        $("input, textarea, select").on("change", onFieldChange);
        if (AccessFrameOrigin && AccessFrameOrigin.length > 0) {
            window.addEventListener("message", function (event) {
                var validOrigins = AccessFrameOrigin.split(";");
                if (validOrigins.filter(function (o) { return ~event.origin.indexOf(o); }).length > 0) {
                    if (isAnyChange && event.data && event.data.action == "SaveForm") {
                        Save_Click();
                    } else if (event.data && event.data.action == "GetData") {
                        getFieldsToSave(function (fields) {
                            window.parent.postMessage({ Action: "SaveData", Fields: fields }, "*");
                        });
                    } else if (event.data && event.data.action == "LoadData") {
                        for (var i = 0; i < event.data.fields.length; i++) {
                            var item = event.data.fields[i];
                            var $field = $("#" + item.ElementId);
                            if ($field.length === 1) {
                                var value = getText($field[0]);
                                if (!value) {
                                    setText($field[0], item.ElementValue.HtmlDecode(), true, true);
                                }
                            }
                        }
                    } else {
                        window.parent.postMessage({ SavedSuccessfully: true }, "*");
                    }
                }
            });
        }

        $('[data-toggle="tooltip"]').tooltip();

        if (!AdminCodes || AdminCodes.indexOf(UserId) === -1) {
            $('.history-restore-button').remove();
        } else {
            $(document).on('click', '.history-restore-button', function (event) {
                var $target = $(event.target);
                var $container = $target.closest('[container-num]');
                var ids = $container.find('[id]').toArray().map(function (e) { return e.id; });
                var searchIds = $container.find('[id].history-restore-search').toArray().map(function (e) { return e.id; });
                var showData = function (logId) {
                    $.ajax({
                        method: 'POST',
                        url: getUrl('SI/GetPreviousLogRecord'),
                        data: {
                            identifyName: IdentifyName,
                            logId: logId,
                            searchIds: searchIds
                        },
                        success: function (resp) {
                            bootbox.hideAll();
                            if (resp && resp.logId > 0) {
                                var logFieldIds = Object.keys(resp.fields).filter(function (f) { return ids.indexOf(f) > -1; });
                                var html = 'LogID: ' + resp.logId + '<br/><br/>' +
                                    logFieldIds
                                        .map(function (fieldId) { return 'Id: <span style="color: blue;">' + fieldId + '</span><br/>მნიშვნელობა: <span style="color: blue;">' + resp.fields[fieldId] + '</span>'; })
                                        .join('<br/><br/>');
                                bootbox.dialog({
                                    message: html,
                                    buttons: {
                                        restore: {
                                            label: 'დამახსოვრება/აღდგენა',
                                            className: 'btn-success',
                                            callback: function () {
                                                var fieldsToRestore = {};
                                                for (var i = 0; i < logFieldIds.length; i++) {
                                                    fieldsToRestore[logFieldIds[i]] = resp.fields[logFieldIds[i]];
                                                }
                                                $.ajax({
                                                    method: 'POST',
                                                    url: getUrl('SI/RestoreContainerFields'),
                                                    data: {
                                                        identifyName: IdentifyName,
                                                        fields: fieldsToRestore
                                                    },
                                                    success: function (resp) {
                                                        if (resp && resp.success) {
                                                            bootbox.hideAll();
                                                            bootbox.alert('ჩანაწერი აღდგა.');
                                                        } else {
                                                            bootbox.alert('ჩანაწერის აღდგენა ვერ ხერხდება.');
                                                        }
                                                    }
                                                });
                                                return false;
                                            }
                                        },
                                        prevRecord: {
                                            label: 'წინა ჩანაწერი',
                                            className: 'btn-primary',
                                            callback: function () {
                                                showData(resp.logId);
                                                return false;
                                            }
                                        },
                                        cancel: {
                                            label: 'გაუქმება',
                                            className: 'btn-default'
                                        }
                                    }
                                }).on('hidden.bs.modal', function () {
                                    if ($(".modal").hasClass('in')) {
                                        $('body').addClass('modal-open');
                                    }
                                });
                            }
                        },
                        error: function (jqXHR, textStatus, errorThrown) {
                            if (settings.onError) {
                                if (jqXHR.responseJSON && jqXHR.responseJSON.message) {
                                    errorThrown = jqXHR.responseJSON.message;
                                }
                                settings.onError('დაფიქსირდა შეცდომა: ' + errorThrown);
                            }
                        }
                    });
                };
                showData(0);
            });
        }

        $(document).trigger('after-elform-load');

        await loadTransferedData({
            onlyNormalFields: Object.keys(Elements || []).length > 0
        });

        $(document).trigger('after-elform-transferdata-load');

        /*if (ActionCommandUrl) {
            var actionCommandWebSocket = new WebSocketApi({
                url: ActionCommandUrl,
                usePlainTextSubProtocol: true,
                onOpen: function () {
                    actionCommandWebSocket.send({
                        action: "SetUserId",
                        text: UserId.toString()
                    });
                },
                onMessage: function (message) {
                    var data = JSON.parse(message.data);
                    if (data && data.action === "ElForm-Fill") {
                        var $focused = $(":focus");
                        if ($focused.length > 0) {
                            data.text.pasteTo($focused[0]);
                        }
                    }
                }
            });
        }*/

        if (baseUrl) {
            var messagesField = $(".messages.no-save, .messages:not([id])");
            //if (messagesField.length === 0) {
            //    messagesField = $(".si-messages.no-save");
            //}
            if (messagesField.length === 1) {
                if (messagesField.is(":visible")) {
                    var url = baseUrl;
                    if (!url.endsWith("/")) {
                        url += "/";
                    }
                    url += "Message/GetAll";
                    var tableId = 0;
                    var itemId = 0;
                    var m = IdentifyName.match(/\.4\.(\d+\.\d+)/);
                    if (m && m[1]) {
                        tableId = 4;
                        itemId = m[1];
                    } else {
                        m = IdentifyName.match(/\.7\.(\d+)/);
                        if (m && m[1]) {
                            tableId = 2;
                            itemId = m[1];
                        }
                    }
                    if (tableId > 0 && itemId > 0) {
                        $.ajax({
                            type: "post",
                            url: url,
                            data: {
                                tableId: tableId,
                                itemId: itemId
                            },
                            success: function (data) {
                                if (data && data.length > 0 && data[0].CreatedAt) {
                                    var text = "";
                                    for (var i = 0; i < data.length; i++) {
                                        var createdAt = moment(data[i].CreatedAt).format("DD/MM/YYYY HH:mm:ss");
                                        text += "<span style=\"text-decoration: underline;\">" + createdAt + "</span> " + data[i].Text + "<br/>";
                                    }
                                    messagesField.html(text);
                                }
                            }
                        });
                    }
                }
            }
        }

        if (typeof (sourceComment) != undefined && sourceComment) {
            var $sourceComment = $(".source-comment");
            if ($sourceComment.length === 0) {
                $sourceComment = $(".si-source-comment");
            }
            $sourceComment.text(sourceComment);
        }

        $('[copy-from-id]')
            .toArray()
            .forEach(function (target) {
                var $target = $(target);
                var sourceId = $target.attr('copy-from-id');
                if (sourceId) {
                    var $source = $('[id="' + sourceId + '"]');
                    if ($source && $source.length === 1) {
                        var source = $source[0];
                        setText(target, getText(source));
                        $source.on('change dp.change copy.from.id', function () {
                            setText(target, getText(source));
                        })
                    }
                }
            });

        if (NoActualPrint) {
            $("#bodyDiv").addClass("unprintable");
        }

        if (LoadAsReadOnly) {
            $(document).trigger("elform.readonly");
            $(document).trigger("elform_readonly");
        }
        if (DisableEhrFields) {
            $(document).trigger("elform.readonly.ehr");
            $(document).trigger("elform_readonly_ehr");
        }
        if (ConfirmStatus === 1) {
            $(document).trigger("form.confirmed");
            $(document).trigger("form_confirmed");
        }

        var priceToText = function (target) {
            var price = getText(target);
            var text = PriceToText(price);
            var targetClass = $(target).attr('price-to-text');
            $('.' + targetClass).each(function (i, e) {
                setText(e, text);
            });
        }
        $(document).on('change input', '[price-to-text]', function (event) { priceToText(event.target); });
        $('[price-to-text]').each(function (i, e) { priceToText(e); });

        if ($('.si-no-action').length > 0) {
            $("#topright").hide();
            $("#notSaved").hide();
            $(".si-form-header").hide();
            $(".printed-incorrectly-text").removeClass("print-if-not-empty").hide();
            window.NoAction = true;
        }

        $('#bodyLoadingDiv').hide();
        $('#bodyDiv').show();
        $('.textarea-initialized').trigger('autoresize');

        window.parent.postMessage({ LoadComplete: true }, "*");
    } catch (ex) {
        $('#bodyDiv').hide();
        $('#bodyLoadingDiv').hide();
        $('#bodyLoadFailDiv').show();
        console.error(ex);
    }
    $(document).trigger("after-elform-load-complete");
    if (LoadAndEmailSend) {
        openPdfPreview();
    }
    window.addEventListener('message', function (event) {
        if (event.data) {
            if (
                event.data.LoadComplete === true
                && event.source.frameElement
            ) {
                let $frame = $(event.source.frameElement);
                if (
                    $frame.parent().hasClass('print-tag-iframe-container')
                    && $frame.data('printTagData')
                ) {
                    event.source.postMessage($frame.data('printTagData'));
                }
            } else if (event.data.type === 'printTagHtml') {
                if (event.data.html && event.data.values) {
                    printHtmlForPrintTag(event.data.html, event.data.values);
                }
                $('.print-tag-iframe-container').remove();
            }
        }
    });
    window.addEventListener('message', function (event) {
        if (event.data && event.data.type === 'printTag') {
            if (event.data.ptid) {
                // Handle the print tag message
                if (event.data.ptu && event.data.ptg) {
                    let $printTagButton = $(`[user-container-user="${event.data.ptu}"][user-container-guid="${event.data.ptg}"] [print-tag][print-tag-id="${event.data.ptid}"]`);
                    $printTagButton.attr('force-print', 'true');
                    $printTagButton.trigger('click');
                } else {
                    let $printTagButton = $(`[print-tag][print-tag-id="${event.data.ptid}"]`);
                    $printTagButton.attr('force-print', 'true');
                    $printTagButton.trigger('click');
                }
            }
        }
    });
}

function SetFormDataCollect() {
    var readyToDelete = [];
    var renderedData = {};
    var doAction = function (resp) {
        var data = resp.data;
        if (data && data.length) {
            for (var j = 0; j < data.length; j++) {
                if (data[j] && Object.keys(data[j]).length > 0) {
                    var $clone = this.clone().removeAttr("form-data-collect");
                    for (var k = 0; k < Object.keys(data[j]).length; k++) {
                        var key = Object.keys(data[j])[k];
                        if (data[j][key]) {
                            $clone.find("[form-data-collect-id='" + key + "']").text(data[j][key]);
                            if (resp.testKods && resp.testKods[data[j][key]]) {
                                $clone.find("[form-data-collect-tests-for-date]").text(resp.testKods[data[j][key]]);
                            }
                        }
                    }
                    if ( // Requirements check
                        // Requireds, where texts empty, not exists.
                        $clone.find("[form-data-collect-required]").toArray().filter(function (e) { return !$(e).text().trim(); }).length === 0
                        && (
                            // Reuired-any not exists.
                            $clone.find("[form-data-collect-required-any]").length === 0
                            // Required-any, where texts not empty, exists.
                            || $clone.find("[form-data-collect-required-any]").toArray().filter(function (e) { return $(e).text().trim(); }).length > 0
                        )
                    ) {
                        $clone.insertBefore(this);

                        $clone.find("[form-data-collect-hide-if-empty]").toArray().filter(function (e) {
                            // Elements where non-empty elements not exists
                            return $(e).find("[form-data-collect-id]").toArray().filter(function (eid) { return $(eid).text().trim(); }).length === 0;
                        }).forEach(function (el) { $(el).hide(); });
                    }
                }
            }
            readyToDelete.push(this);
        }
    };
    for (var i = 0; i < $("[form-data-collect]").length; i++) {
        var $element = $($("[form-data-collect]")[i]);
        var $testsForDate = $element.find("[form-data-collect-tests-for-date]");
        var testsForDateId = $testsForDate.length === 1 ? $testsForDate.attr("form-data-collect-tests-for-date") : null;
        var fromFormName = $element.attr("form-data-collect");
        if (renderedData[fromFormName]) {
            doAction.call($element, renderedData[fromFormName]);
        } else if (typeof (IdentifyName) != 'undefined') {
            $.ajax({
                async: false,
                url: getUrl("SI/GetFormDataCollect"),
                type: "post",
                data: {
                    identifyName: IdentifyName,
                    fromFormName: fromFormName,
                    testsForDateId: testsForDateId,
                    baseUrl: baseUrl
                },
                context: $element,
                success: function (resp) {
                    if (resp) {
                        renderedData[fromFormName] = resp;
                        doAction.call(this, resp);
                    }
                }
            });
        }
    }
    for (var i = 0; i < readyToDelete.length; i++) {
        readyToDelete[i].remove();
    }
}

function ShowModal(url, value, successCallback) {
    var sharedObject = {};
    sharedObject.value = value;

    if (window.showModalDialog) {
        var retValue = showModalDialog(url, sharedObject, "dialogWidth:800px; dialogHeight:600px; dialogLeft:100px; dialogTop:50px; resizable: yes; scroll: no; status: no;");
        if (retValue != undefined && typeof retValue == typeof "") {
            successCallback(retValue);
        }
    } else {
        // for similar functionality in Opera, but it's not modal!
        var modal = window.open(url, null, "width=600,height=400,left=200,top=100,modal=yes,alwaysRaised=yes");
        modal.dialogArguments = sharedObject;
        modal.window.onbeforeunload = function () {
            var retValue = modal.window.returnValue;
            if (retValue) {
                successCallback(retValue);
            }
        };
    }
}

$(document).on('form_confirmed', function () {
    if (!AdminCodes || AdminCodes.indexOf(UserId) === -1) {
        $('.disable-after-confirm').attr('disabled', 'disabled');
        $('.hide-after-confirm').hide();
    }
});

$(document).on('form_after_confirmed', function () {
    if (
        ConfirmStatus == 1
        && UserId > 0
        && IdentifyName
        && baseUrl
    ) {
        if ($('.generate-form100-pdf-for-insurance').length > 0) {
            $.ajax({
                type: 'post',
                url: getUrl('SI/GenerateElFormPdfForInsurance'),
                data: {
                    baseUrl: baseUrl,
                    identifyName: IdentifyName,
                    userId: UserId,
                    name: 'form-100'
                }
            });
        } else if ($('.generate-coronarography-pdf-for-insurance').length > 0) {
            $.ajax({
                type: 'post',
                url: getUrl('SI/GenerateElFormPdfForInsurance'),
                data: {
                    baseUrl: baseUrl,
                    identifyName: IdentifyName,
                    userId: UserId,
                    name: 'coronarography'
                }
            });
        } else if ($('.generate-case-pdf-for-insurance').length > 0) {
            $.ajax({
                type: 'post',
                url: getUrl('SI/GenerateElFormPdfForInsurance'),
                data: {
                    baseUrl: baseUrl,
                    identifyName: IdentifyName,
                    userId: UserId,
                    name: ''
                }
            });
        }
    }
});

$(document).on('elform_saved', function () {
    if (
        ConfirmStatus == 1
        && UserId > 0
        && IdentifyName
        && baseUrl
    ) {
        if ($('.generate-form100-pdf-for-insurance').length > 0) {
            var formName = new URLSearchParams(location.search).get('formname');
            $.ajax({
                type: 'post',
                url: getUrl('SI/GenerateElFormPdfForInsurance'),
                data: {
                    baseUrl: baseUrl,
                    identifyName: IdentifyName,
                    formName: formName,
                    userId: UserId,
                    name: 'form-100'
                }
            });
        } else if ($('.generate-case-pdf-for-insurance').length > 0) {
            $.ajax({
                type: 'post',
                url: getUrl('SI/GenerateElFormPdfForInsurance'),
                data: {
                    baseUrl: baseUrl,
                    identifyName: IdentifyName,
                    formName: formName,
                    userId: UserId,
                    name: ''
                }
            });
        }
    }
});

$(document).on('change dp.change si.change', '[repeatable-copy-to]', function (event) {
    var $source = $(event.target);
    var $target = $source
        .parents('[container-num]')
        .find('.' + $source.attr('repeatable-copy-to'));
    var value = getText($source[0])
    $target.each(function (i, e) {
        setText(e, value);
    });
});

$(document).on("after-elform-load", function () {
    $('[repeatable-copy-to]').trigger('si.change');
});

$(document).on('change dp.change si.change', '[repeatable-copy-to-nonempty]', function (event) {
    var $source = $(event.target);
    var $target = $source
        .parents('[container-num]')
        .find('.' + $source.attr('repeatable-copy-to-nonempty'));
    $target.each(function (i, e) {
        if (!getText(e)) {
            setText(e, getText($source[0]));
        }
    });
});

$(document).on("after-elform-load", function () {
    $('[repeatable-copy-to-nonempty]').trigger('si.change');
});

$(document).on('click', '[load-researches-before-datetime]', function (event) {
    var $target = $(event.target);
    var $container = $target.closest('[container-num]');
    var loadToClass = $target.attr('load-researches-before-datetime');
    var $loadTo = $container.find('.' + loadToClass);
    if ($loadTo.length === 0) {
        return;
    }
    var datetimeFilterClass = $target.attr('datetime-filter-class');
    var $datetimeFilter = $container.find('.' + datetimeFilterClass);
    var datetimeFilterValue = getText($datetimeFilter[0]);
    if (datetimeFilterValue) {
        if (/^\d{2}\/\d{2}\/\d{4} \d{2}:\d{2}$/.test(datetimeFilterValue)) {
            datetimeFilterValue = moment(datetimeFilterValue, 'DD/MM/YYYY HH:mm').format('YYYY-MM-DD HH:mm');
        } else if (/^\d{2}\/\d{2}\/\d{4}$/.test(datetimeFilterValue)) {
            datetimeFilterValue = moment(datetimeFilterValue, 'DD/MM/YYYY').format('YYYY-MM-DD');
        }
    }
    setText($loadTo[0], '');
    fetch(getUrl('SI/GetResearches'), {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            baseUrl: baseUrl,
            identifyName: IdentifyName,
            dateBeforeTime: datetimeFilterValue
        })
    })
        .then(function (resp) { return resp.json(); })
        .then(function (resp) {
            if (resp && resp.length > 0) {
                var result = resp.map(r => r.NosologyKod + ' ' + r.Name).join(';\n');
                setText($loadTo[0], result);
            }
        });
});
$(document).on('click', '[load-researches-to-class][datetime-filter-class]', async function (event) {
    let $target = $(event.target);
    let $container = $target.closest('[user-container-user][user-container-guid]');
    if ($container.length === 0) {
        $container = $target.closest('.custom-container');
    }
    if ($container.length === 0) {
        return;
    }
    let loadToClass = $target.attr('load-researches-to-class');
    let $loadTo = $container.find('.' + loadToClass);
    if ($loadTo.length === 0) {
        return;
    }
    let datetimeFilterClass = $target.attr('datetime-filter-class');
    let $datetimeFilter = $container.find('.' + datetimeFilterClass);
    let datetimeFilterValue = getText($datetimeFilter[0]);
    if (datetimeFilterValue) {
        if (/^\d{2}\/\d{2}\/\d{4} \d{2}:\d{2}$/.test(datetimeFilterValue)) {
            datetimeFilterValue = moment(datetimeFilterValue, 'DD/MM/YYYY HH:mm').format('YYYY-MM-DD HH:mm');
        } else if (/^\d{2}\/\d{2}\/\d{4}$/.test(datetimeFilterValue)) {
            datetimeFilterValue = moment(datetimeFilterValue, 'DD/MM/YYYY').format('YYYY-MM-DD');
        }
    }
    let result = '';
    async function getResearchData() {
        let resp = await fetchBasicJsonPostJson('/Research/ElForm_ResearchesOfDayAfterTime', {
            data: {
                datetime: datetimeFilterValue
            }
        });
        if (resp && !resp.hasError && resp.data && resp.data.length > 0) {
            result += resp.data.join(';\n') + '\n\n';
        }
    }
    async function getPrescriptionHtml() {
        let resp = await fetchBasicJsonPostJson('/Prescription/ElForm_PrescriptionsOfDayAfterTime', {
            data: {
                datetime: datetimeFilterValue,
                cursusFilter: $target.hasClass('cursus-filter')
            }
        });
        if (resp && !resp.hasError && resp.data) {
            if (resp.data.DrugPrescriptions && resp.data.DrugPrescriptions.length > 0) {
                result += resp.data.DrugPrescriptions.join('\n') + '\n\n';
            }
            if (resp.data.Cocktails && resp.data.Cocktails.length > 0) {
                result += resp.data.Cocktails.map(function (c) {
                    return c.join("\n+");
                }).join('\n\n');
            }
        }
    }
    await getResearchData();
    await getPrescriptionHtml();
    if ($target.hasClass('always-append')) {
        setText($loadTo[0], getText($loadTo[0]) + '\n' + result);
    } else {
        setText($loadTo[0], result);
    }
});

$(document).on('click', '.connected-patient', function (event) {
    var $target = $(event.target);
    fetch(getUrl('SI/GetConnectedPatientsHistory'), {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            baseUrl: baseUrl,
            identifyName: IdentifyName
        })
    })
        .then(function (resp) { return resp.json(); })
        .then(function (resp) {
            if (resp) {
                if (resp.message) {
                    bootbox.alert(resp.message);
                } else if (resp.length > 0) {
                    var formatDate = function (date) {
                        return moment(date).format('DD/MM/YYYY');
                    }
                    ChooseListAsync({
                        title: 'დაკავშირებული პაციენტები',
                        data: resp,
                        valueSelector: function (item) {
                            return item.PatientCode;
                        },
                        nameSelector: function (item) {
                            var age = item.DateOfBirth ? calculateAge(item.DateOfBirth) : '';
                            var ageText = age && age.years > 0 ? ' (' + age.years + ' წლის)' : '';
                            var dateOfBirth = item.DateOfBirth ? formatDate(item.DateOfBirth) : '';
                            return item.PersonalNumber + ' '
                                + item.FirstName + ' '
                                + item.LastName + ' '
                                + dateOfBirth
                                + ageText + ' '
                                + item.HistoryNumber;
                        }
                    }).then(function (item) {
                        var $container = $target.closest('[container-num]');
                        if ($container.length === 0) {
                            $container = $(document);
                        }

                        $container.find('.' + $target.attr('history-number'))
                            .each(function (i, e) {
                                setText(e, item.HistoryNumber);
                            });

                        $container.find('.' + $target.attr('patient'))
                            .each(function (i, e) {
                                setText(e, item.FirstName + ' ' + item.LastName);
                            });

                        $container.find('.' + $target.attr('patient-pid'))
                            .each(function (i, e) {
                                setText(e, item.PersonalNumber);
                            });
                        $container.find('.' + $target.attr('patient-dateofbirth'))
                            .each(function (i, e) {
                                var dateOfBirth = item.DateOfBirth ? formatDate(item.DateOfBirth) : '';
                                setText(e, dateOfBirth);
                            });
                        $container.find('.' + $target.attr('patient-age'))
                            .each(function (i, e) {
                                var age = item.DateOfBirth ? calculateAge(item.DateOfBirth) : '';
                                var ageText = age && age.years > 0 ? age.years + ' წლის' : '';
                                setText(e, ageText);
                            });
                    });
                }
            }
        });
});

$(document).on('after-elform-load', function () {
    if (RequestElements.signNumerationNumber) {
        $('.show-for-esign-pdf').show();
        $('.hide-for-esign-pdf').hide();
    } else {
        $('.show-for-esign-pdf').hide();
        $('.hide-for-esign-pdf').show();
    }
});

$(document).on('after-elform-load', function () {
    let placeholdersMap = {
        "PLACE": Place
    };
    for (const key of Object.keys(placeholdersMap)) {
        $('img').toArray().filter(e => e.src && e.src.includes(`%7B${key}%7D`)).forEach(e => e.src = e.src.replace(new RegExp('%7B' + key + '%7D', 'g'), placeholdersMap[key]));
    }
});
