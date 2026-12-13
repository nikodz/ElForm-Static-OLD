async function openPdfPreview() {
	var pdfPreviewAction = async function () {
		if (ResearchCode) {
			printForm(true, true);
			$('#mainDiv').removeClass('unprintable');
			$('.no-print, .unprintable, .blockUI').remove();
			[...document.getElementsByTagName('script')].forEach(function (i) { i.remove(); });

			var blobToBase64 = async function (content) {
				return await new Promise(function (resolve, reject) {
					var reader = new FileReader();
					reader.onload = function () {
						var contentBase64 = this.result.replace(/^data:.+;base64,/, '');
						resolve(contentBase64);
					};
					reader.onerror = reject;
					reader.readAsDataURL(content);
				});
			};

			[...document.querySelectorAll('link')].forEach(async function (linkNode) {
				await fetch(linkNode.href)
					.then(function (response) { return response.text(); })
					.then(function (content) {
						var styleNode = document.createElement('style');
						styleNode.innerHTML = content;
						linkNode.parentNode.replaceChild(styleNode, linkNode);
					})
					.catch(function () {
						linkNode.parentNode.removeChild(linkNode);
					});
			});

			[...document.querySelectorAll('img')].forEach(async function (imageNode) {
				await fetch(imageNode.src)
					.then(function (response) { return response.blob(); })
					.then(async function (content) {
						await blobToBase64(content)
							.then(function (base64) {
								imageNode.src = 'data:image/jpeg;base64,' + base64;
							}).catch(function () {
								imageNode.src = '';
							});
					}).catch(function () {
						imageNode.src = '';
					});
			});

			var sylfaenFontFaceTtf_Node = document.getElementById('sylfaen_font_face_ttf');
			await fetch(bpg_glaho_sylfaen_Url)
				.then(function (response) { return response.blob(); })
				.then(async function (content) {
					await blobToBase64(content)
						.then(function (base64) {
							sylfaenFontFaceTtf_Node.innerHTML = '@@font-face {' +
								' font-family: \'Sylfaen (BPG Glaho Sylfaen)\';' +
								' src: url(data:font/truetype;base64,' + base64 + ') format(\'truetype\');' +
								'}';
						}).catch(function () {
							sylfaenFontFaceTtf_Node.parentNode.removeChild(sylfaenFontFaceTtf_Node);
						});
				}).catch(function () {
					sylfaenFontFaceTtf_Node.parentNode.removeChild(sylfaenFontFaceTtf_Node);
				});

			var url = baseUrl;
			if (!url.endsWith('/')) {
				url += '/';
			}
			var match = /^.+\.4\.\d+\.\d+\.(\d+)$/.exec(IdentifyName);
			var elFormCode = match ? match[1] : null;
			url += 'ElForm/PdfPreview?researchCode=' + ResearchCode + '&elFormCode=' + elFormCode;
			var pdfPreviewWindow = window.open(url);
			window.addEventListener("message", function (event) {
				if (event.data.pageLoad === true) {
					pdfPreviewWindow.postMessage({
						setContent: true,
						html: document.documentElement.outerHTML
					}, "*");
				} else if (event.data.close === true) {
					window.close();
				}
			});
		}
	};

	var disableConfirm = (ownerUser <= 0 || UserId == ownerUser || Trusted > 0)
		&& ConfirmStatus == 1 || (!nosave || nosave != "0");
	if (ConfirmStatus != 1 && !disableConfirm) {
		// CONFIRM
		ConfirmForm(pdfPreviewAction, true);
	} else if (ableToSave()) {
		// SAVE
		Save_Click(pdfPreviewAction, true);
	} else if (EmailSend) {
		pdfPreviewAction();
	}
}