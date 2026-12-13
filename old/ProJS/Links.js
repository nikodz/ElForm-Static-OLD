var linksTimer, openedLink, closeChildAfterPrint;

function loadLinks(div) {
    if ($('input[type=checkbox][name=SelectAllLinks]').length === 0) {
        return;
    }
    var cbSelectAll = $('input[type=checkbox][name=SelectAllLinks]')[0];
    cbSelectAll.onclick = selectAllClick;
    try {
        if (window.SILinks == undefined && window.opener && window.opener.SILinks) {
            window.SILinks = window.opener.SILinks;
        }
        if (SILinks) {
            var tblLinks = $(div).find('#tblLinks')[0];
            var tbodies = tblLinks.getElementsByTagName('tbody');
            if (tbodies.length > 0) {
                tblLinks = tbodies[0];
            }
            for (var name in SILinks) {
                var link = document.createElement('a');
                link.innerHTML = name.translate('gt', 'ka');;
                link.href = SILinks[name];
                var tr = document.createElement('tr');

                var td = document.createElement('td');
                var cb = document.createElement('input');
                cb.type = 'checkbox';
                cb.name = 'cbLink';
                cb.value = SILinks[name];
                td.appendChild(cb);
                tr.appendChild(td);

                td = document.createElement('td');
                td.appendChild(link);
                tr.appendChild(td);

                tblLinks.appendChild(tr);
            }
            //cbSelectAll.checked = true;
            //cbSelectAll.onclick();
            div.style.display = '';
            window.SILinks = SILinks;
        }
    } catch (ex) { }
}

function selectAllClick() {
    $('input[type=checkbox][name=cbLink]').prop('checked', this.checked);
}

function printLinks() {
    var links = [];
    $('input[type=checkbox][name=cbLink]').each(function () {
        if (this.checked) {
            links.push($(this).val());
        }
    });
    closeChildAfterPrint = true;
    if (links.length > 0) {
        openedLink = window.open(links.shift() + '&LoadAndPrint=true');
        linksTimer = setInterval(function () { printLink(links) }, 500);
    }
}

function printLink(links) {
    if (openedLink.closed) {
        clearInterval(linksTimer);
        if (links.length == 0) {
            closeChildAfterPrint = false;
            return;
        }
        openedLink = window.open(links.shift() + '&LoadAndPrint=true');
        linksTimer = setInterval(function () { printLink(links) }, 500);
    }
}