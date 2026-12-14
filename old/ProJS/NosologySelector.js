function InitializeNosolgoySelector($container) {
    if (!$container || $container.length === 0) {
        $container = $(document);
    }
    $container.find("[nosology-name]:not(.initialized-nosology-selector)").each(function (index, element) {
        var $element = $(element);
        let buttonText = `პრაისი`;
        if ($element.attr('button-text')) {
            buttonText += ' ' + $element.attr('button-text');
        }
        $(`<button type="button" class="btn btn-primary btn-sm no-print wm-nosology-selector" kod-id="${$element.attr('user-container-id') || $element.attr('id')}" title="${buttonText}">${buttonText}</button>`).insertBefore($element);
        $element.addClass("initialized-nosology-selector");
    });
}


function loadNosologyPrice(serviceCode) {
    return new Promise(function (resolve) {
        fetch(getUrl("SI/GetNosologyPrices"), {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                baseUrl: baseUrl,
                kod: serviceCode
            })
        })
            .then(function (response) { return response.json(); })
            .then(function (response) {
                if (response && response.data && response.data.length > 0 && response.data[0].price) {
                    resolve(response.data[0].price);
                }
            });
    });
}

function nosologyLaboratorySet($kod, laboratories) {
    var laboratoryClass = $kod.attr("nosology-laboratory-class");
    if (!laboratoryClass) {
        return;
    }
    var $userContainer = $kod.parents('[user-container-user][user-container-guid]');
    var $laboratory = $userContainer.find('.' + laboratoryClass);
    if ($laboratory.length === 0) {
        var $repeatableContainer = $kod.closest('[container-num]');
        var $laboratory = $repeatableContainer.find('.' + laboratoryClass);
    }
    if ($laboratory.length === 0) {
        $laboratory = $('.' + laboratoryClass);
    }
    if ($laboratory.length === 1) {
        function setLaboratoryValue(value) {
            setText($laboratory[0], value);
            $laboratory.trigger('si.change');
            let messageForEmpty = $laboratory.attr('message-for-empty');
            if (messageForEmpty && !value) {
                bootbox.alert(messageForEmpty);
            }
        }
        if ($laboratory.hasClass('single-laboratory')) {
            async function loadMohClassifier(filter) {
                let resp = await fetchBasicUrlGetJson('/ElForm/GetMohClassifier', { data: filter });
                if (resp && !resp.hasError) {
                    return resp.data || [];
                }
                return [];
            }

            async function isValidLaboratory(search) {
                // same moh-code-prefix filter as MohClassifiers.js
                if (!mohCodeMatchesPrefixes(search, getMohCodePrefixes($laboratory[0]))) {
                    return false;
                }
                let laboratorys = await loadMohClassifier({ classifierName: "Laboratory", byCode: true, searchText: search });
                return laboratorys.some(laboratory => laboratory.FullCode == search);
            }

            if (laboratories.length > 0) {
                isValidLaboratory(laboratories[0])
                    .then(isValid => {
                        if (isValid) {
                            setLaboratoryValue(laboratories[0]);
                        } else {
                            let message = $laboratory.attr('invalid-code-message') || 'არასწორი Laboratory კოდი.';
                            bootbox.alert(message);
                        }
                    });
            }
        } else {
            setLaboratoryValue(laboratories.join('; '));
        }
    }
}

function nosologyNcspSet($kod, ncsps) {
    var ncspClass = $kod.attr("nosology-ncsp-class");
    if (!ncspClass) {
        return;
    }
    var $userContainer = $kod.parents('[user-container-user][user-container-guid]');
    var $ncsp = $userContainer.find('.' + ncspClass);
    if ($ncsp.length === 0) {
        var $repeatableContainer = $kod.closest('[container-num]');
        var $ncsp = $repeatableContainer.find('.' + ncspClass);
    }
    if ($ncsp.length === 0) {
        $ncsp = $('.' + ncspClass);
    }
    if ($ncsp.length === 1) {
        function setNcspValue(value) {
            setText($ncsp[0], value);
            $ncsp.trigger('si.change');
            let messageForEmpty = $ncsp.attr('message-for-empty');
            if (messageForEmpty && !value) {
                bootbox.alert(messageForEmpty);
            }
        }
        if ($ncsp.hasClass('single-ncsp')) {
            async function loadMohClassifier(filter) {
                let resp = await fetchBasicUrlGetJson('/ElForm/GetMohClassifier', { data: filter });
                if (resp && !resp.hasError) {
                    return resp.data || [];
                }
                return [];
            }

            async function isValidNcsp(search) {
                // same moh-code-prefix filter as MohClassifiers.js
                if (!mohCodeMatchesPrefixes(search, getMohCodePrefixes($ncsp[0]))) {
                    return false;
                }
                let ncsps = await loadMohClassifier({ classifierName: "NCSP", byCode: true, searchText: search });
                return ncsps.some(ncsp => ncsp.FullCode == search);
            }

            if (ncsps.length > 0) {
                isValidNcsp(ncsps[0])
                    .then(isValid => {
                        if (isValid) {
                            setNcspValue(ncsps[0]);
                        } else {
                            let message = $ncsp.attr('invalid-code-message') || 'არასწორი NCSP კოდი.';
                            bootbox.alert(message);
                        }
                    });
            }
        } else {
            setNcspValue(ncsps.join('; '));
        }
    }
}

function nosologyPriceSet($kod, serviceCode) {
    var priceClass = $kod.attr("nosology-price-class");
    if (!priceClass) {
        return;
    }
    var $userContainer = $kod.parents('[user-container-user][user-container-guid]');
    var $price = $userContainer.find('.' + priceClass);
    if ($price.length === 0) {
        var $repeatableContainer = $kod.closest('[container-num]');
        var $price = $repeatableContainer.find('.' + priceClass);
    }
    if ($price.length === 0) {
        $price = $('.' + priceClass);
    }
    if ($price.length === 1) {
        loadNosologyPrice(serviceCode).then(function (price) {
            setText($price[0], price);
            $price.trigger('si.change');
        });
    }
}

function openNosologySelector(nosologyType, customNosologyTypes, selectCallback, keepOpen, serviceType, searchAsNcsp, searchWithContains) {
    var nosologySelectorHtml = '<div>' +
        '<div>' +
        '<input class="form-control wm-nosology-selector-search" placeholder="ძებნა" />' +
        '</div>' +
        '<div class="wm-nosology-selector-list"></div>' +
        '</div>';
    var $dialog = bootbox.dialog({
        title: "აირჩიეთ კოდი",
        message: nosologySelectorHtml,
        onEscape: true,
        backdrop: true
    });
    var selectedNosologies = [];
    $dialog.on("shown.bs.modal", function () {
        var signal = new AbortController();
        var lastSearch = "";
        var updateFunc = async function () {
            var search = $dialog.find(".wm-nosology-selector-search").val();
            if (lastSearch === search && search) {
                return;
            }
            var hasSearchValue = search.length >= 3 || (search.length >= 2 && (search[0] == ' ' || search[0] == '*'));
            if (!hasSearchValue && search) {
                return;
            }
            lastSearch = search;
            if (signal && !signal.aborted) {
                signal.abort();
            }
            signal = new AbortController();
            $(".wm-nosology-selector-list").html("");
            var customNosologyTypesParam = customNosologyTypes
                ? customNosologyTypes
                    .split(',')
                    .filter(function (i) { return /^\d+$/.test(i); })
                    .map(function (i) { return +i; })
                : null;
            let resp = await fetchBasicJsonPostJson('/Nosology/ElForm_Search', {
                data: {
                    Search: hasSearchValue ? (searchWithContains ? '*' + search : search) : null,
                    NosologyType: nosologyType,
                    CustomNosologyTypes: customNosologyTypesParam || [],
                    Favorites: !search,
                    ServiceType: serviceType,
                    SearchAsNcsp: searchAsNcsp || false
                },
                signal: signal.signal
            }, {
                blockUI: hasSearchValue
            });
            if (resp && !resp.hasError && resp.data.length > 0) {
                var rowsHtml = resp.data.map(function (item, index) {
                    var nosologySelectedClass = selectedNosologies.indexOf(item.Kod) > -1 ? ' nosology-selected' : '';
                    return '<tr class="wm-nosology-selector-item' + nosologySelectedClass + '">' +
                        '<td class="wm-nosology-selector-item-kod">' + item.Kod + '</td>' +
                        '<td class="wm-nosology-selector-item-name">' + item.Name + '</td>' +
                        '<td class="wm-nosology-selector-item-ncsp wm-nosology-selector-item-ncsp-' + index + '">' + (
                            item.Ncsps
                                ? item.Ncsps.map(function (n) { return '<div style="white-space: nowrap;"><span class="wm-nosology-selector-item-ncsp-value">' + n + '</span><span class="glyphicon glyphicon-copy wm-clickable" wm-ncsp-copy title="კოპირება ' + n.replace(/"/g, '%22') + '"></span></div>'; }).join(" ")
                                : ""
                        ) + '</td>' +
                        '<td>' +
                        (
                            item.Ncsps && item.Ncsps.length
                                ? '<span class="glyphicon glyphicon-copy wm-clickable" wm-ncsp-copy=".wm-nosology-selector-item-ncsp-' + index + '" title="NCSP-ს კოპირება"></span>'
                                : ''
                        ) + '</td>' +
                        '</tr>';
                }).join("");
                var html = '<table class="wm-nosology-selector-list-table">' + rowsHtml + '</table>';
                $(".wm-nosology-selector-list").html(html);
                $(".wm-nosology-selector-list [wm-ncsp-copy]").on("click", function (event) {
                    var selector = $(event.target).attr("wm-ncsp-copy");
                    var $target = selector ? $(selector) : $(event.target).prev();
                    var text = $target.text();
                    copyToClipboard(text, $dialog[0]);
                });
            }
        };
        $dialog.find(".wm-nosology-selector-search")
            .on("change", updateFunc)
            .on("keypress", function (event) {
                if (event.which == 13) {
                    updateFunc();
                }
            });
        $dialog.find(".wm-nosology-selector-search").focus();
        updateFunc();
    });
    $dialog.on("click", ".wm-nosology-selector-item-kod, .wm-nosology-selector-item-name", function (event) {
        var $nosology = $(event.currentTarget).parent();
        if ($nosology.hasClass('nosology-selected')) {
            return;
        }
        var kod = $nosology.find(".wm-nosology-selector-item-kod").text();
        var name = $nosology.find(".wm-nosology-selector-item-name").text();
        var ncsps = $nosology.find('.wm-nosology-selector-item-ncsp-value')
            .toArray()
            .map(e => $(e).text());
        selectCallback(kod, name, ncsps);
        if (keepOpen) {
            $nosology.addClass('nosology-selected');
            selectedNosologies.push(kod);
            $dialog.find(".wm-nosology-selector-search").focus();
        } else {
            $dialog.modal('hide');
        }
    });
}

$(function () {
    $(document).on("click", ".wm-nosology-selector", function (event) {
        var $button = $(event.target);
        var $userContainer = $button.parents('[user-container-user][user-container-guid]');
        var $kod = $userContainer.find('[user-container-id="' + $button.attr("kod-id") + '"]');
        if ($kod.length === 0) {
            $kod = $('[id="' + $button.attr("kod-id") + '"]');
        }
        var $name = $userContainer.find('[user-container-id="' + $kod.attr("nosology-name") + '"]');
        if ($name.length === 0) {
            $name = $('[id="' + $kod.attr("nosology-name") + '"]');
        }
        var serviceType = $kod.attr('service-type');
        serviceType = serviceType == 'diagnosis' ? 1
            : serviceType == 'research' ? 2
                : serviceType == 'all' ? 0
                    : 2;
        if ($button.length === 1 && $kod.length === 1 && $name.length === 1) {
            openNosologySelector($kod.attr("nosology-type"), $kod.attr("custom-nosology-type"), function (kod, name, ncsps) {
                setText($kod[0], kod);
                setText($name[0], name);
                $kod.trigger('si.change');
                nosologyPriceSet($kod, kod);
                nosologyNcspSet($kod, ncsps);
                nosologyLaboratorySet($kod, ncsps);
            }, false, serviceType, $kod.hasClass('search-as-ncsp'), $kod.hasClass('search-with-contains'));
        }
    });
});