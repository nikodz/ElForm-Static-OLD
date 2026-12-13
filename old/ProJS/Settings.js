function Settings() {
    CloseMenuDivs();

    var Left = this.Cord[0];
    var Top = this.Cord[1];
    GetSettings(function (Values) { OpenSettingsMenu(Left, Top, Values); });
}

function OpenSettingsMenu(Left, Top, Values) {
    if (!Values) Values = {};

    var SettingsDiv = $(document.createElement("div")).attr("id", "SettingsDiv")
        .css("position", "absolute").css("left", Left).css("top", Top)
        .css("background-color", "#aaaaaa").css("align", "center");

    // AutoFill Checkbox
    $(document.createElement("input")).attr("id", "cbAutoFill").attr("type", "checkbox")
        .attr("checked", Values.AutoFill).appendTo(SettingsDiv);
    $(document.createElement("label")).attr("for", "cbAutoFill")
        .text("ავტომატური შევსება").appendTo(SettingsDiv);
    $(document.createElement("br")).appendTo(SettingsDiv);

    // PrintAfterConfirm Checkbox
    $(document.createElement("input")).attr("id", "cbPrintAfterConfirm").attr("type", "checkbox")
        .attr("checked", Values.PrintAfterConfirm).appendTo(SettingsDiv);
    $(document.createElement("label")).attr("for", "cbPrintAfterConfirm")
        .text("ბეჭვდა დადასტურების შემდეგ").appendTo(SettingsDiv);
    $(document.createElement("br")).appendTo(SettingsDiv);

    // OriginalContextMenu Checkbox
    $(document.createElement("input"))
        .attr("id", "cbPrintAfterConfirm")
        .attr("type", "checkbox")
        .attr("checked", getOriginalContextmenu())
        .on('click', function (event) {
            setOriginalContextmenu($(event.target).is(':checked'));
        }).appendTo(SettingsDiv);
    $(document.createElement("label")).attr("for", "cbOriginalContextMenu")
        .text("სისტემის მენიუ").appendTo(SettingsDiv);
    $(document.createElement("br")).appendTo(SettingsDiv);

    // Save Button
    $(document.createElement("input")).attr("type", "button").val("Save")
        .click(function () { SetSettings(function (data) { CloseMenuDivs(); }); })
        .css("width", "80px").css("height", "23px").css("vertical-align", "top")
        .css("white-space", "normal").css("text-decoration", "none").appendTo(SettingsDiv);

    // Cancel Button
    $(document.createElement("input")).attr("type", "button").val("Close").click(CloseMenuDivs)
        .css("width", "80px").css("height", "23px").css("vertical-align", "top")
        .css("white-space", "normal").css("text-decoration", "none").appendTo(SettingsDiv);

    SettingsDiv.appendTo(document.body);
}

function GetSettings(SuccessCallback) {
    $.ajax({
        type: "POST",
        url: getUrl("SI/GetUserSettings"),
        data: { PlaceName: Place, UserID: UserId },
        success: SuccessCallback,
        blockUI: false
    });
}

function SetSettings(SuccessCallback) {
    if ($("#cbAutoFill").length == 0
        || $("#cbPrintAfterConfirm").length == 0)
        return;
    $.ajax({
        type: "POST",
        url: getUrl("SI/SetUserSettings"),
        data: {
            PlaceName: Place, UserID: UserId,
            AutoFill: $("#cbAutoFill").is(":checked"),
            PrintAfterConfirm: $("#cbPrintAfterConfirm").is(":checked")
        },
        success: function (data) { SuccessCallback(data); }
    });
}