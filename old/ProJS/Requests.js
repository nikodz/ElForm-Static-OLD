var ElementsList = ["input", "textarea", "select"];
function Request() {
    var Req;
    if (window.XMLHttpRequest) Req = new XMLHttpRequest();
    else if (window.ActiveXObject) {
        try {
            Req = new ActiveXObject("Msxml2.XMLHTTP");
        }
        catch (e) {
            try {
                Req = new ActiveXObject("Microsoft.XMLHTTP");
            }
            catch (e) {
                Req = false;
            }
        }
    }
    return Req;
}
function get(URL) {
    var Req = Request();
    Req.onreadystatechange = function () {
        if (Req.readyState == 4 && Req.status == 200) {
            document.getElementById("mainDiv").innerHTML = Req.responseText;
        }
    }
    Req.open("POST", URL);
    Req.setRequestHeader("Content-Type", "application/x-www-form-urlencoded");
    Req.send(null);
}