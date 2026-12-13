var mohClassifierTypes = ["ICD10", "ICPC2", "NCSP", "Laboratory"];

// Allowed code prefixes of a classifier field, from moh-code-prefix="A, QX" (comma separated, case-insensitive).
// Also used by NosologySelector.js (isValidNcsp).
function getMohCodePrefixes(element) {
    var value = $(element).attr("moh-code-prefix");
    if (!value) {
        return [];
    }
    return value.split(",")
        .map(function (p) { return p.trim().toUpperCase(); })
        .filter(function (p) { return p.length > 0; });
}

function mohCodeMatchesPrefixes(code, prefixes) {
    if (!prefixes || prefixes.length === 0) {
        return true;
    }
    var upperCode = (code || "").toUpperCase();
    return prefixes.some(function (p) { return upperCode.indexOf(p) === 0; });
}

function InitMohClassifiers($container) {
    var classifierCodeSearchRegex = /^[a-zA-Z\d\.\\/*_-]+$/;
    // Keeps codes matching the prefixes, plus their parent nodes (only for navigating, not selectable).
    function filterByPrefixes(data, prefixes) {
        if (!prefixes || prefixes.length === 0) {
            return data;
        }
        return data.filter(function (i) {
            var code = (i.FullCode || "").toUpperCase();
            return mohCodeMatchesPrefixes(code, prefixes)
                || (i.HasChildren && prefixes.some(function (p) { return p.indexOf(code) === 0; }));
        });
    }
    function InitMohClassifier($container, name) {
        var className = name.toLowerCase();
        var $mohClassifiers = $container && $container.length === 1 ? $container.find("[moh-" + className + "]") : $("[moh-" + className + "]");

        var $initializedElements = $();
        $mohClassifiers.each(function (index, element) {
            var $element = $(element);
            if ($element.hasClass("moh-" + className + "-initialized")) {
                return;
            }
            $element.addClass("moh-" + className + "-initialized");
            $initializedElements.add($element);
            var $nameElement = $element.parents('[user-container-user][user-container-guid]').find('[user-container-id="' + $element.attr("moh-" + className) + '"]');
            if ($nameElement.length === 0) {
                $nameElement = $('[id="' + $element.attr("moh-" + className) + '"]');
            }
            var shortName = className == "laboratory" ? "LAB" : className.toUpperCase();
            var $button = $('<button type="button" class="btn btn-primary btn-sm no-print" title="' + className + '">' + shortName + '</button>');
            $element.after($button);
            $button.on("click", function () {
                showSearch(name, className, element, $nameElement);
            });
            $element.on("change", async function (event, skipSearchPopup) {
                var codeSearch = getText(event.target).trim();
                setText(element, "", undefined, true);
                $(element).trigger('copy.from.id');
                $(element).trigger('classifier_select');
                if ($nameElement.length === 1) {
                    setText($nameElement[0], "", undefined, true);
                    $nameElement.trigger('copy.from.id');
                    $nameElement.trigger('classifier_select');
                }
                //var selectAnyCode = $element.hasClass("moh-select-any-code");
                var selectAnyCode = !$element.hasClass("moh-select-only-last-code");
                var searchWithCode = classifierCodeSearchRegex.test(codeSearch);
                var prefixes = getMohCodePrefixes(element);
                let resp = await searchInMohClassifier(selectAnyCode, name, searchWithCode, codeSearch, prefixes);
                if (resp) {
                    if (resp.length === 1 && mohCodeMatchesPrefixes(resp[0].FullCode, prefixes)) {
                        setText(element, resp[0].FullCode, undefined, true);
                        $(element).trigger('copy.from.id');
                        $(element).trigger('classifier_select');
                        if ($nameElement.length === 1) {
                            setText($nameElement[0], resp[0].GeoName, undefined, true);
                            $nameElement.trigger('copy.from.id');
                            $nameElement.trigger('classifier_select');
                        }
                    } else if (selectAnyCode && searchWithCode && mohCodeMatchesPrefixes(codeSearch, prefixes)
                        && resp.filter(function (i) { return i.FullCode.toUpperCase() === codeSearch.toUpperCase(); }).length === 1
                    ) {
                        var item = resp.filter(function (i) { return i.FullCode.toUpperCase() === codeSearch.toUpperCase(); })[0];
                        setText(element, item.FullCode, undefined, true);
                        $(element).trigger('copy.from.id');
                        $(element).trigger('classifier_select');
                        if ($nameElement.length === 1) {
                            setText($nameElement[0], item.GeoName, undefined, true);
                            $nameElement.trigger('copy.from.id');
                            $nameElement.trigger('classifier_select');
                        }
                    } else if (!skipSearchPopup) {
                        showSearch(name, className, element, $nameElement, codeSearch, resp);
                    }
                }
                event.preventDefault();
            });
        });
        $initializedElements.trigger('change', [true]);
    }

    async function loadMohClassifier(filter) {
        let resp = await fetchBasicUrlGetJson('/ElForm/GetMohClassifier', { data: filter });
        if (resp && !resp.hasError) {
            return resp.data || [];
        }
        return [];
    }
    async function getMohClassifier(selectAnyCode, name, parentId, prefixes) {
        return filterByPrefixes(await loadMohClassifier({
            classifierName: name,
            parentId: parentId || '',
            selectAnyCode: selectAnyCode
        }), prefixes);
    }
    async function searchInMohClassifier(selectAnyCode, name, byCode, searchText, prefixes) {
        return filterByPrefixes(await loadMohClassifier({
            classifierName: name,
            byCode: byCode || false,
            searchText: searchText || '',
            selectAnyCode: selectAnyCode
        }), prefixes);
    }
    function getListHtml(className, data, selectAnyCode, prefixes) {
        return '<table class="moh-classifier-table">' + data.map(function (i) {
            var selectCodeHtml = selectAnyCode && mohCodeMatchesPrefixes(i.FullCode, prefixes)
                ? '<span class="moh-classifier-select-code glyphicon glyphicon-ok" style="cursor: pointer; color: green; margin-right: 10px;"></span>'
                : '';
            var detail = i.HasDetails === true
                ? '<span style="float: right; cursor: pointer;" class="glyphicon glyphicon-search moh-' + className + '-detail" title="დეტალები: ' + i.FullCode + '" fullCode="' + i.FullCode + '"></span>'
                : "";
            return '<tr><td>' +
                selectCodeHtml +
                '<span moh-' + className + '-id="' + i.ID + '"' +
                ' class="moh-' + className + '-code' + (i.HasChildren ? ' moh-' + className + '-code-has-children' : '') + '"' +
                ' style="cursor: pointer; color: blue; margin-right: 15px;">' + i.FullCode + '</span>' +
                '<span class="moh-' + className + '-name">' + i.GeoName + '</span></td><td>' +
                detail +
                '</td></tr>';
        }).join("") + "</table>";
    }

    function showSearch(name, className, element, $nameElement, initialCodeSearch, initialData) {
        //var selectAnyCode = $(element).hasClass("moh-select-any-code");
        var selectAnyCode = !$(element).hasClass("moh-select-only-last-code");
        var prefixes = getMohCodePrefixes(element);
        var showSearchModal = function (resp) {
            var searchHtml = '<div>' +
                '<input type="text" class="moh-classifier-code-search" placeholder="კოდი" style="width: 70px;" />' +
                '<input type="text" lang="ka" class="moh-classifier-search" placeholder="მინიმუმ 5 სიმბოლო" style="width: 300px;" />' +
                '</div > ';
            var $dialogHtml = $('<div class="moh-' + className + '-modal-container">' + searchHtml + '<div class="moh-' + className + '-path"></div><div class="moh-' + className + '-list"></div></div>');
            if (resp && resp.length > 0) {
                $dialogHtml.find(".moh-" + className + "-list").html(getListHtml(className, resp, selectAnyCode, prefixes));
                BootstrapDialog.show({
                    title: name.toUpperCase(),
                    message: $dialogHtml,
                    onshown: function (dialog) {
                        dialog.$modal.on("click", ".moh-icd10-detail", function (event) {
                            var fullCode = $(event.target).attr("fullCode");
                            var title = $(event.target).attr("title");
                            loadMohClassifier({
                                fullCode: fullCode
                            }).then(function (resp) {
                                BootstrapDialog.show({
                                    title: title,
                                    message: '<div>' +

                                        '<div>შენიშვნა</div><div style="border: 1px solid black;">' +
                                        (resp.Note || "") +
                                        '</div>' +

                                        '<hr/>' +

                                        '<div>იგულისხმება</div><div style="border: 1px solid black;">' +
                                        (resp.Inclusion || "&nbsp;") +
                                        '</div>' +

                                        '<hr/>' +

                                        '<div>არ იგულისხმება</div><div style="border: 1px solid black;">' +
                                        (resp.Exclusion || "&nbsp;") +
                                        '</div>' +

                                        '</div>'
                                });
                            });
                        });
                        if (initialCodeSearch && initialCodeSearch.length > 0) {
                            if (classifierCodeSearchRegex.test(initialCodeSearch) && initialCodeSearch.length >= 5) {
                                dialog.$modal.find(".moh-classifier-code-search").val(initialCodeSearch);
                            } else {
                                dialog.$modal.find(".moh-classifier-search").val(initialCodeSearch);
                            }
                            dialog.$modal.find(".moh-" + className + "-list").html(getListHtml(className, initialData, selectAnyCode, prefixes));
                        }
                        setKeyboard(dialog.$modal.find("input, textarea"));
                        dialog.$modal.on("click", ".moh-classifier-select-code", function (event) {
                            var $cont = $(event.target).parent();
                            var id = $cont.find('.moh-' + className + '-code').text();
                            var name = $cont.find('.moh-' + className + '-name').text();
                            setText(element, id, undefined, true);
                            $(element).trigger('copy.from.id');
                            $(element).trigger('classifier_select');
                            if ($nameElement.length === 1) {
                                setText($nameElement[0], name, undefined, true);
                                $nameElement.trigger('copy.from.id');
                                $nameElement.trigger('classifier_select');
                            }
                            dialog.$modal.modal("hide");
                        });
                        dialog.$modal.find(".moh-classifier-code-search").on("change", function (event) {
                            var $codeSearch = $(event.target);
                            var value = $codeSearch.val();
                            if (value && value.length >= 1) {
                                $codeSearch.parent().find(".moh-classifier-search").val(null);
                                searchInMohClassifier(selectAnyCode, name, true, value, prefixes).then(function (resp2) {
                                    dialog.$modal.find(".moh-" + className + "-list").html(getListHtml(className, resp2, selectAnyCode, prefixes));
                                });
                            } else {
                                var $path = dialog.$modal.find(".moh-" + className + "-path");
                                var id = $path.find("[moh-classifier-id]:last()").attr("moh-classifier-id") || null;
                                getMohClassifier(selectAnyCode, name, id, prefixes).then(function (resp2) {
                                    dialog.$modal.find(".moh-" + className + "-list").html(getListHtml(className, resp2, selectAnyCode, prefixes));
                                });
                            }
                        });
                        function onSearchTextChange(event) {
                            var $search = $(event.target);
                            var value = $search.val();
                            if (value && value.length >= 1) {
                                $search.parent().find(".moh-classifier-code-search").val(null);
                                searchInMohClassifier(selectAnyCode, name, false, value, prefixes).then(function (resp2) {
                                    dialog.$modal.find(".moh-" + className + "-list").html(getListHtml(className, resp2, selectAnyCode, prefixes));
                                });
                            } else {
                                var $path = dialog.$modal.find(".moh-" + className + "-path");
                                var id = $path.find("[moh-classifier-id]:last()").attr("moh-classifier-id") || null;
                                getMohClassifier(selectAnyCode, name, id, prefixes).then(function (resp2) {
                                    dialog.$modal.find(".moh-" + className + "-list").html(getListHtml(className, resp2, selectAnyCode, prefixes));
                                });
                            }
                        };
                        dialog.$modal.find(".moh-classifier-search").on("change", onSearchTextChange);
                        dialog.$modal.find(".moh-classifier-search").on("keypress", function (event) {
                            if (event.which == 13) {
                                onSearchTextChange(event);
                            }
                        });
                        dialog.$modal.find(".moh-" + className + "-modal-container").on("click", ".moh-" + className + "-code.moh-" + className + "-code-has-children", function (event) {
                            var $dialog = $(event.delegateTarget);
                            var $path = $dialog.find(".moh-" + className + "-path");
                            var $code = $(event.currentTarget);
                            var id = $code.attr("moh-" + className + "-id");
                            var fullCode = $code.html();
                            var splitter = $path.html() ? " > " : "";
                            $path.html($path.html() + '<span style="color: red; cursor: pointer;" moh-classifier-id="' + id + '">' + splitter + fullCode + '</span>');
                            $dialog.find(".moh-" + className + "-list").html("");
                            getMohClassifier(selectAnyCode, name, id, prefixes).then(function (resp2) {
                                $dialog.find(".moh-" + className + "-list").html(getListHtml(className, resp2, selectAnyCode, prefixes));
                            });
                        });
                        dialog.$modal.find(".moh-" + className + "-modal-container").on("click", ".moh-" + className + "-code:not(.moh-" + className + "-code-has-children)", function (event) {
                            var $code = $(event.currentTarget);
                            var id = $code.html();
                            var name = $code.parent().find(".moh-" + className + "-name").html();
                            setText(element, id, undefined, true);
                            $(element).trigger('copy.from.id');
                            $(element).trigger('classifier_select');
                            if ($nameElement.length === 1) {
                                setText($nameElement[0], name, undefined, true);
                                $nameElement.trigger('copy.from.id');
                                $nameElement.trigger('classifier_select');
                            }
                            dialog.$modal.modal("hide");
                        });
                        dialog.$modal.on("click", "[moh-classifier-id]", function (event) {
                            var $path = $(event.target);
                            var $prev = $path.prev();
                            var id = $prev.attr("moh-classifier-id");
                            if (!id) {
                                id = null;
                            }
                            while ($path.next().length > 0) {
                                $path.next().remove();
                            }
                            if ($path.length > 0) {
                                $path.remove();
                            }
                            getMohClassifier(selectAnyCode, name, id, prefixes).then(function (resp2) {
                                dialog.$modal.find(".moh-" + className + "-list").html(getListHtml(className, resp2, selectAnyCode, prefixes));
                            });
                        });
                    }
                });
            }
        };
        if (initialData && initialData.length > 0) {
            showSearchModal(initialData);
        } else {
            getMohClassifier(selectAnyCode, name, null, prefixes).then(function (resp) { showSearchModal(resp); });
        }
    }

    for (var i = 0; i < mohClassifierTypes.length; i++) {
        InitMohClassifier($container, mohClassifierTypes[i]);
    }
}
